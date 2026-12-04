export type TxnType = "CREDIT" | "DEBIT";
export type TxnStatus = "SUCCESS" | "FAILED";
export interface ThrowAssertionSpec {
  readonly mustContain: readonly string[];
  readonly mustNotContain?: readonly string[];
}

function assertThrowsWithTokens(
  fn: () => unknown,
  spec: ThrowAssertionSpec,
  label: string,
): void {
  let threw = false;
  let errMessage = "";

  try {
    fn();
  } catch (err) {
    threw = true;
    errMessage = err instanceof Error ? err.message : String(err);
  }

  assertEqual(threw, true, `${label}: expected function to throw Error`);

  for (const token of spec.mustContain) {
    if (!errMessage.includes(token)) {
      throw new Error(
        `${label}: error message ${JSON.stringify(errMessage)} missing ${JSON.stringify(token)}`,
      );
    }
  }

  for (const token of spec.mustNotContain ?? []) {
    if (errMessage.includes(token)) {
      throw new Error(
        `${label}: error message ${JSON.stringify(errMessage)} must NOT include ${JSON.stringify(token)}`,
      );
    }
  }
}

// S11 & Q16: gọi `validateTxns` trước; mảng rỗng trả `false` (phương án nguyên văn S11 = `true`);
// mảng không rỗng và không có giao dịch `FAILED` thì trả `true`.
export function isCleanStatement(txns: readonly Transaction[]): boolean {
  validateTxns(txns);

  if (txns.length === 0) {
    return false;
  }

  return !txns.some((txn) => txn.status === "FAILED");
}

type CleanExpectedSpec =
  | { readonly kind: "boolean"; readonly value: boolean }
  | { readonly kind: "throw"; readonly spec: ThrowAssertionSpec };

function runCleanStatementCase(
  id: string,
  txns: readonly Transaction[],
  expected: CleanExpectedSpec,
  check: (pass: boolean, message: string) => void,
): void {
  const snap = captureSnapshot(txns);

  try {
    if (expected.kind === "throw") {
      assertThrowsWithTokens(() => isCleanStatement(txns), expected.spec, id);
      assertSnapshotUnchanged(txns, snap, `${id} (after throw attempt)`);
    } else {
      const actual = isCleanStatement(txns);
      assertSnapshotUnchanged(txns, snap, id);
      assertEqual(actual, expected.value, `${id}: isCleanStatement`);
    }

    check(true, `${id} passed`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    check(false, `${id} failed: ${msg}`);
  }
}

export interface Transaction {
  readonly id: string;
  readonly type: TxnType;
  readonly amount: number;
  readonly status: TxnStatus;
  readonly note: string;
}

export interface StatementSummary {
  readonly totalCredit: number;
  readonly totalDebit: number;
  readonly closingBalance: number;
  readonly successCount: number;
  readonly failedCount: number;
}

export interface BalanceLine {
  readonly id: string;
  readonly balanceAfter: number;
}

// Helper kiểm tra số nguyên an toàn: loại trừ NaN, Infinity, float, string, vượt MAX_SAFE_INTEGER
function isSafeInt(val: unknown): val is number {
  return typeof val === "number" && Number.isSafeInteger(val);
}

// Hàm validate danh sách giao dịch dùng chung cho các hàm xử lý `txns` (Q19).
// Q12 (quyết định thiết kế, thêm TC19a/b/c cho case vừa PENDING vừa amount = 0):
// kiểm `status` trước `amount` trên từng dòng để nếu dòng vừa có status lạ vừa có amount bẩn
// thì báo lỗi trạng thái trước, kèm `txn.id` giúp vận hành định vị nhanh dòng lỗi.
export function validateTxns(txns: readonly Transaction[]): void {
  for (const txn of txns) {
    if (txn.status !== "SUCCESS" && txn.status !== "FAILED") {
      throw new Error(`Invalid status in txn ${txn.id}: ${String(txn.status)}`);
    }

    if (!isSafeInt(txn.amount) || txn.amount <= 0) {
      throw new Error(`Invalid amount in txn ${txn.id}: ${String(txn.amount)}`);
    }
  }
}

// Kiểm tra `openingBalance` trước rồi mới gọi `validateTxns(txns)` (thứ tự `openingBalance -> txns`).
// `TC34` đóng vai trò characterization test / người gác cho mutant `M29` (đảo thứ tự `txns` trước `openingBalance`).
export function validateStatementInput(
  opening: number,
  txns: readonly Transaction[],
): void {
  if (!isSafeInt(opening)) {
    throw new Error(`Invalid openingBalance: ${String(opening)}`);
  }

  validateTxns(txns);
}

export function runningBalance(
  opening: number,
  txns: readonly Transaction[],
): BalanceLine[] {
  validateStatementInput(opening, txns);

  // Giữ biến số dư tích lũy bên ngoài callback vì `.map()` duyệt từng phần tử
  // nhưng kết quả mỗi dòng phụ thuộc trạng thái số dư trước đó;
  // bản chất `.map()` luôn trả về mảng mới có độ dài đúng bằng `txns.length`.
  let balance = opening;

  return txns.map((txn) => {
    // Giao dịch `FAILED` không đổi số dư, giữ nguyên `balance` hiện tại.
    if (txn.status === "SUCCESS") {
      balance =
        txn.type === "CREDIT" ? balance + txn.amount : balance - txn.amount;
    }

    return {
      id: txn.id,
      balanceAfter: balance,
    };
  });
}

// Gọi `validateStatementInput` trực tiếp và tính `totalCredit`, `totalDebit`, `closingBalance`
// độc lập để invariant `closing === opening + totalCredit - totalDebit` ở runner kiểm chéo thực chất.
export function summarize(
  opening: number,
  txns: readonly Transaction[],
): StatementSummary {
  validateStatementInput(opening, txns);

  const successCount = txns.filter((txn) => txn.status === "SUCCESS").length;
  const failedCount = txns.filter((txn) => txn.status === "FAILED").length;

  const totalCredit = txns
    .filter((txn) => txn.status === "SUCCESS" && txn.type === "CREDIT")
    .reduce((sum, txn) => sum + txn.amount, 0);

  const totalDebit = txns
    .filter((txn) => txn.status === "SUCCESS" && txn.type === "DEBIT")
    .reduce((sum, txn) => sum + txn.amount, 0);

  // Không rút gọn thành `opening + totalCredit - totalDebit` dù kết quả bằng nhau:
  // nếu tính từ cùng hai biến này, invariant ở runner sẽ thành tautology (luôn đúng)
  // và mất khả năng bắt lỗi nếu `totalCredit` hoặc `totalDebit` lọc/cộng sai.
  const closingBalance = txns
    .filter((txn) => txn.status === "SUCCESS")
    .reduce(
      (balance, txn) =>
        txn.type === "CREDIT" ? balance + txn.amount : balance - txn.amount,
      opening,
    );

  return {
    totalCredit,
    totalDebit,
    closingBalance,
    successCount,
    failedCount,
  };
}

// Tái dùng `runningBalance` và kiểm tra độ dài khớp trước khi ánh xạ chỉ số `i` sang `txns[i]`.
// Giả định Q06 (cách b): ghi nhận mọi giao dịch DEBIT thành công có `balanceAfter` sau giao dịch < 0.
export function findOverdraftIds(
  opening: number,
  txns: readonly Transaction[],
): string[] {
  validateStatementInput(opening, txns);
  const lines = runningBalance(opening, txns);

  if (lines.length !== txns.length) {
    throw new Error(
      `findOverdraftIds: runningBalance length mismatch (${lines.length} vs ${txns.length})`,
    );
  }

  return txns
    .filter(
      (txn, i) =>
        txn.status === "SUCCESS" &&
        txn.type === "DEBIT" &&
        lines[i].balanceAfter < 0,
    )
    .map((txn) => txn.id);
}
export function totalsByType(
  txns: readonly Transaction[],
): Record<TxnType, number> {
  validateTxns(txns);

  return txns
    .filter((txn) => txn.status !== "FAILED")
    .reduce<Record<TxnType, number>>(
      (acc, txn) => ({
        ...acc,
        [txn.type]: txn.amount,
      }),
      { CREDIT: 0, DEBIT: 0 },
    );
}


// --- Runner & 34 Test Cases ---

// Mọi field của `Transaction` đều là kiểu nguyên thủy (`string` / `number`),
// nên spread nông `{ ...txn }` đủ tách bản chụp độc lập cho từng phần tử;
// nếu model sau này có object/mảng lồng nhau thì cần copy sâu hơn.
function captureSnapshot(txns: readonly Transaction[]): Transaction[] {
  const snap: Transaction[] = [];
  for (const txn of txns) {
    snap.push({ ...txn });
  }
  return snap;
}

function assertSnapshotUnchanged(
  txns: readonly Transaction[],
  snap: readonly Transaction[],
  label: string,
): void {
  if (txns.length !== snap.length) {
    throw new Error(`${label}: input length mutated (${snap.length} -> ${txns.length})`);
  }
  for (let i = 0; i < txns.length; i++) {
    const cur = txns[i];
    const prev = snap[i];
    if (
      cur.id !== prev.id ||
      cur.type !== prev.type ||
      !Object.is(cur.amount, prev.amount) ||
      cur.status !== prev.status ||
      cur.note !== prev.note
    ) {
      throw new Error(`${label}: element at index ${i} (${prev.id}) was mutated`);
    }
  }
}

function formatValue(val: unknown): string {
  return typeof val === "string" ? JSON.stringify(val) : String(val);
}

function assertEqual<T>(actual: T, expected: T, label: string): void {
  if (!Object.is(actual, expected)) {
    throw new Error(
      `${label} | expected: ${formatValue(expected)} | actual: ${formatValue(actual)}`,
    );
  }
}

function assertBalanceLinesEqual(
  actual: readonly BalanceLine[],
  expected: readonly BalanceLine[],
  label: string,
): void {
  assertEqual(actual.length, expected.length, `${label}: runningBalance.length`);
  for (let i = 0; i < expected.length; i++) {
    assertEqual(actual[i].id, expected[i].id, `${label}: runningBalance[${i}].id`);
    assertEqual(
      actual[i].balanceAfter,
      expected[i].balanceAfter,
      `${label}: runningBalance[${i}].balanceAfter`,
    );
  }
}

function assertStringArrayEqual(
  actual: readonly string[],
  expected: readonly string[],
  label: string,
): void {
  assertEqual(actual.length, expected.length, `${label}: length`);
  for (let i = 0; i < expected.length; i++) {
    assertEqual(actual[i], expected[i], `${label}[${i}]`);
  }
}

interface ExpectNormal {
  kind: "normal";
  totalCredit: number;
  totalDebit: number;
  closing: number;
  successCount: number;
  failedCount: number;
  runningBalance: readonly BalanceLine[];
  overdraftIds: readonly string[];
}

type TargetFnName = "summarize" | "runningBalance" | "findOverdraftIds";

interface ExpectThrow {
  kind: "throw";
  target: TargetFnName;
  // Known limitation: hiện dùng `.includes()` theo chuỗi con nên token ngắn như "T01" có thể khớp nhầm "T010";
  // ưu tiên truyền token có ngữ cảnh rõ ràng như `"txn T01:"`.
  mustContain: readonly string[];
  mustNotContain?: readonly string[];
}

type ExpectedSpec = ExpectNormal | ExpectThrow;

function runStatementCase(
  id: string,
  opening: number,
  txns: readonly Transaction[],
  expected: ExpectedSpec,
  check: (pass: boolean, message: string) => void,
): void {
  const snap = captureSnapshot(txns);

  try {
    if (expected.kind === "throw") {
      // Dùng cờ `threw` để TC bắt buộc fail nếu hàm mục tiêu không ném `Error`
      let threw = false;
      let errMessage = "";

      try {
        if (expected.target === "summarize") {
          summarize(opening, txns);
        } else if (expected.target === "runningBalance") {
          runningBalance(opening, txns);
        } else {
          findOverdraftIds(opening, txns);
        }
      } catch (err) {
        threw = true;
        errMessage = err instanceof Error ? err.message : String(err);
      }

      assertSnapshotUnchanged(txns, snap, `${id} (after throw attempt)`);
      assertEqual(threw, true, `${id}: expected ${expected.target} to throw Error`);

      for (const token of expected.mustContain) {
        if (!errMessage.includes(token)) {
          throw new Error(
            `${id}: error message ${JSON.stringify(errMessage)} missing ${JSON.stringify(token)}`,
          );
        }
      }

      // Đặt ngang hàng (không lồng bên trong mustContain) để mustNotContain luôn chạy kể cả khi mustContain rỗng
      for (const token of expected.mustNotContain ?? []) {
        if (errMessage.includes(token)) {
          throw new Error(
            `${id}: error message ${JSON.stringify(errMessage)} must NOT include ${JSON.stringify(token)}`,
          );
        }
      }
    } else {
      // Gọi `runningBalance` và assert `assertBalanceLinesEqual` ngay sau đó để nếu thiếu dòng
      // thì báo lỗi `runningBalance.length` ngay tại bước này trước khi chạy tiếp các hàm sau.
      const lines = runningBalance(opening, txns);
      assertBalanceLinesEqual(lines, expected.runningBalance, id);

      const sum = summarize(opening, txns);
      const overdrafts = findOverdraftIds(opening, txns);

      assertSnapshotUnchanged(txns, snap, id);

      assertEqual(sum.totalCredit, expected.totalCredit, `${id}: totalCredit`);
      assertEqual(sum.totalDebit, expected.totalDebit, `${id}: totalDebit`);
      assertEqual(sum.closingBalance, expected.closing, `${id}: closingBalance`);
      assertEqual(sum.successCount, expected.successCount, `${id}: successCount`);
      assertEqual(sum.failedCount, expected.failedCount, `${id}: failedCount`);
      assertStringArrayEqual(overdrafts, expected.overdraftIds, `${id}: overdraftIds`);

      // Đặt invariant sau các assert theo từng field để field sai chỉ ra đúng vị trí trước;
      // ghi rõ `closing vs opening+credit-debit` để không nhầm `closing` sai khi lỗi ở `totalCredit`/`totalDebit`.
      const expectedByFormula = opening + sum.totalCredit - sum.totalDebit;
      if (!Object.is(sum.closingBalance, expectedByFormula)) {
        throw new Error(
          `${id}: invariant mismatch (closing vs opening+credit-debit) | closing: ${formatValue(sum.closingBalance)} | opening+credit-debit: ${formatValue(expectedByFormula)}`,
        );
      }
    }

    check(true, `${id} passed`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    check(false, `${id} failed: ${msg}`);
  }
}

function makeTxn(
  id: string,
  type: TxnType,
  amount: number,
  status: TxnStatus,
  note = "Sao kê",
): Transaction {
  return { id, type, amount, status, note };
}
type TotalsSpec =
  | { kind: "totals"; value: Record<TxnType, number> }
  | { kind: "throws"; tokens: readonly string[] };

function assertTotalsMatch(
  actual: Record<TxnType, number>,
  expected: Record<TxnType, number>,
  label: string,
): void {
  const actualKeys = Object.keys(actual);
  const expectedKeys = Object.keys(expected);

  if (actualKeys.length !== expectedKeys.length) {
    throw new Error(
      `${label} | expected key count: ${expectedKeys.length} | actual: ${actualKeys.length}`,
    );
  }

  for (const key of expectedKeys as TxnType[]) {
    if (actual[key] !== expected[key]) {
      throw new Error(
        `${label} (${key}) | expected: ${expected[key]} | actual: ${actual[key]}`,
      );
    }
  }
}

function runTotalsCase(
  id: string,
  txns: readonly Transaction[],
  spec: TotalsSpec,
  check: (pass: boolean, message: string) => void,
): void {
  try {
    const actual = totalsByType(txns);

    if (spec.kind === "throws") {
      check(false, `${id} failed: expected error, but returned ${JSON.stringify(actual)}`);
      return;
    }

    assertTotalsMatch(actual, spec.value, `${id}: totalsByType`);
    check(true, `${id} passed`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);

    if (spec.kind === "throws") {
      const hasAllTokens = spec.tokens.every((token) => message.includes(token));
      check(
        hasAllTokens,
        hasAllTokens
          ? `${id} passed`
          : `${id} failed: missing expected token in "${message}"`,
      );
      return;
    }

    check(false, `${id} failed: ${message}`);
  }
}

export function runStatementSuite(
  startSuite: (name: string, expectedTotal: number) => void,
  check: (pass: boolean, message: string) => void,
  endSuite: () => void,
): void {
  const EXPECTED_TOTAL = 43;
  startSuite("Statement v1.1 Suite", EXPECTED_TOTAL);

  runStatementCase(
    "TC01",
    1_000_000,
    [],
    {
      kind: "normal",
      totalCredit: 0,
      totalDebit: 0,
      closing: 1_000_000,
      successCount: 0,
      failedCount: 0,
      runningBalance: [],
      overdraftIds: [],
    },
    check,
  );

  runStatementCase(
    "TC02",
    500_000,
    [makeTxn("T01", "CREDIT", 200_000, "SUCCESS")],
    {
      kind: "normal",
      totalCredit: 200_000,
      totalDebit: 0,
      closing: 700_000,
      successCount: 1,
      failedCount: 0,
      runningBalance: [{ id: "T01", balanceAfter: 700_000 }],
      overdraftIds: [],
    },
    check,
  );

  runStatementCase(
    "TC03",
    1_000_000,
    [
      makeTxn("T01", "DEBIT", 300_000, "SUCCESS"),
      makeTxn("T02", "DEBIT", 900_000, "FAILED"),
      makeTxn("T03", "CREDIT", 500_000, "SUCCESS"),
    ],
    {
      kind: "normal",
      totalCredit: 500_000,
      totalDebit: 300_000,
      closing: 1_200_000,
      successCount: 2,
      failedCount: 1,
      runningBalance: [
        { id: "T01", balanceAfter: 700_000 },
        { id: "T02", balanceAfter: 700_000 },
        { id: "T03", balanceAfter: 1_200_000 },
      ],
      overdraftIds: [],
    },
    check,
  );

  runStatementCase(
    "TC04",
    1_000_000,
    [
      makeTxn("T01", "CREDIT", 400_000, "FAILED"),
      makeTxn("T02", "DEBIT", 250_000, "FAILED"),
    ],
    {
      kind: "normal",
      totalCredit: 0,
      totalDebit: 0,
      closing: 1_000_000,
      successCount: 0,
      failedCount: 2,
      runningBalance: [
        { id: "T01", balanceAfter: 1_000_000 },
        { id: "T02", balanceAfter: 1_000_000 },
      ],
      overdraftIds: [],
    },
    check,
  );

  runStatementCase(
    "TC05",
    500_000,
    [makeTxn("T01", "DEBIT", 500_000, "SUCCESS")],
    {
      kind: "normal",
      totalCredit: 0,
      totalDebit: 500_000,
      closing: 0,
      successCount: 1,
      failedCount: 0,
      runningBalance: [{ id: "T01", balanceAfter: 0 }],
      overdraftIds: [],
    },
    check,
  );

  runStatementCase(
    "TC06",
    500_000,
    [makeTxn("T01", "DEBIT", 500_001, "SUCCESS")],
    {
      kind: "normal",
      totalCredit: 0,
      totalDebit: 500_001,
      closing: -1,
      successCount: 1,
      failedCount: 0,
      runningBalance: [{ id: "T01", balanceAfter: -1 }],
      overdraftIds: ["T01"],
    },
    check,
  );

  runStatementCase(
    "TC07",
    -200_000,
    [
      makeTxn("T01", "CREDIT", 350_000, "SUCCESS"),
      makeTxn("T02", "DEBIT", 50_000, "SUCCESS"),
    ],
    {
      kind: "normal",
      totalCredit: 350_000,
      totalDebit: 50_000,
      closing: 100_000,
      successCount: 2,
      failedCount: 0,
      runningBalance: [
        { id: "T01", balanceAfter: 150_000 },
        { id: "T02", balanceAfter: 100_000 },
      ],
      overdraftIds: [],
    },
    check,
  );

  runStatementCase(
    "TC08",
    -200_000,
    [
      makeTxn("T01", "DEBIT", 100_000, "SUCCESS"),
      makeTxn("T02", "DEBIT", 50_000, "SUCCESS"),
    ],
    {
      kind: "normal",
      totalCredit: 0,
      totalDebit: 150_000,
      closing: -350_000,
      successCount: 2,
      failedCount: 0,
      runningBalance: [
        { id: "T01", balanceAfter: -300_000 },
        { id: "T02", balanceAfter: -350_000 },
      ],
      overdraftIds: ["T01", "T02"],
    },
    check,
  );

  runStatementCase(
    "TC09",
    -500_000,
    [
      makeTxn("T01", "CREDIT", 100_000, "SUCCESS"),
      makeTxn("T02", "DEBIT", 200_000, "SUCCESS"),
    ],
    {
      kind: "normal",
      totalCredit: 100_000,
      totalDebit: 200_000,
      closing: -600_000,
      successCount: 2,
      failedCount: 0,
      runningBalance: [
        { id: "T01", balanceAfter: -400_000 },
        { id: "T02", balanceAfter: -600_000 },
      ],
      overdraftIds: ["T02"],
    },
    check,
  );

  runStatementCase(
    "TC10",
    -200_000,
    [
      makeTxn("T01", "DEBIT", 100_000, "FAILED"),
      makeTxn("T02", "CREDIT", 50_000, "SUCCESS"),
    ],
    {
      kind: "normal",
      totalCredit: 50_000,
      totalDebit: 0,
      closing: -150_000,
      successCount: 1,
      failedCount: 1,
      runningBalance: [
        { id: "T01", balanceAfter: -200_000 },
        { id: "T02", balanceAfter: -150_000 },
      ],
      overdraftIds: [],
    },
    check,
  );

  runStatementCase(
    "TC11",
    1_000_000,
    [
      makeTxn("T01", "DEBIT", 200_000, "SUCCESS"),
      makeTxn("T01", "DEBIT", 100_000, "SUCCESS"),
    ],
    {
      kind: "normal",
      totalCredit: 0,
      totalDebit: 300_000,
      closing: 700_000,
      successCount: 2,
      failedCount: 0,
      runningBalance: [
        { id: "T01", balanceAfter: 800_000 },
        { id: "T01", balanceAfter: 700_000 },
      ],
      overdraftIds: [],
    },
    check,
  );

  const dirtyZeroTxns = [
    makeTxn("T01", "CREDIT", 100_000, "SUCCESS"),
    makeTxn("T02", "DEBIT", 0, "SUCCESS"),
  ];
  runStatementCase(
    "TC12a",
    1_000_000,
    dirtyZeroTxns,
    { kind: "throw", target: "summarize", mustContain: ["txn T02:", "amount"] },
    check,
  );
  runStatementCase(
    "TC12b",
    1_000_000,
    dirtyZeroTxns,
    { kind: "throw", target: "runningBalance", mustContain: ["txn T02:", "amount"] },
    check,
  );
  runStatementCase(
    "TC12c",
    1_000_000,
    dirtyZeroTxns,
    { kind: "throw", target: "findOverdraftIds", mustContain: ["txn T02:", "amount"] },
    check,
  );

  const twoDirtyTxns = [
    makeTxn("T01", "CREDIT", 100.5, "SUCCESS"),
    makeTxn("T02", "DEBIT", Number.NaN, "SUCCESS"),
  ];
  runStatementCase(
    "TC13a",
    1_000_000,
    twoDirtyTxns,
    { kind: "throw", target: "summarize", mustContain: ["txn T01:", "amount"] },
    check,
  );
  runStatementCase(
    "TC13b",
    1_000_000,
    twoDirtyTxns,
    { kind: "throw", target: "runningBalance", mustContain: ["txn T01:", "amount"] },
    check,
  );
  runStatementCase(
    "TC13c",
    1_000_000,
    twoDirtyTxns,
    { kind: "throw", target: "findOverdraftIds", mustContain: ["txn T01:", "amount"] },
    check,
  );

  const validSingleTxn = [makeTxn("T01", "CREDIT", 100_000, "SUCCESS")];
  runStatementCase(
    "TC14a",
    Number.NaN,
    validSingleTxn,
    { kind: "throw", target: "summarize", mustContain: ["openingBalance"] },
    check,
  );
  runStatementCase(
    "TC14b",
    Number.NaN,
    validSingleTxn,
    { kind: "throw", target: "runningBalance", mustContain: ["openingBalance"] },
    check,
  );
  runStatementCase(
    "TC14c",
    Number.NaN,
    validSingleTxn,
    { kind: "throw", target: "findOverdraftIds", mustContain: ["openingBalance"] },
    check,
  );

  const unknownStatusTxns = [
    makeTxn("T01", "CREDIT", 200_000, "PENDING" as unknown as TxnStatus),
  ];
  runStatementCase(
    "TC15a",
    1_000_000,
    unknownStatusTxns,
    { kind: "throw", target: "summarize", mustContain: ["txn T01:", "status"] },
    check,
  );
  runStatementCase(
    "TC15b",
    1_000_000,
    unknownStatusTxns,
    { kind: "throw", target: "runningBalance", mustContain: ["txn T01:", "status"] },
    check,
  );
  runStatementCase(
    "TC15c",
    1_000_000,
    unknownStatusTxns,
    { kind: "throw", target: "findOverdraftIds", mustContain: ["txn T01:", "status"] },
    check,
  );

  runStatementCase(
    "TC16",
    1_000_000,
    [
      makeTxn("T01", "CREDIT", 200_000, "SUCCESS"),
      makeTxn("T02", "DEBIT", 100_000, "FAILED"),
    ],
    {
      kind: "normal",
      totalCredit: 200_000,
      totalDebit: 0,
      closing: 1_200_000,
      successCount: 1,
      failedCount: 1,
      runningBalance: [
        { id: "T01", balanceAfter: 1_200_000 },
        { id: "T02", balanceAfter: 1_200_000 },
      ],
      overdraftIds: [],
    },
    check,
  );

  const negativeAmountTxns = [makeTxn("T01", "CREDIT", -50_000, "SUCCESS")];
  runStatementCase(
    "TC17a",
    1_000_000,
    negativeAmountTxns,
    { kind: "throw", target: "summarize", mustContain: ["txn T01:", "amount"] },
    check,
  );
  runStatementCase(
    "TC17b",
    1_000_000,
    negativeAmountTxns,
    { kind: "throw", target: "runningBalance", mustContain: ["txn T01:", "amount"] },
    check,
  );
  runStatementCase(
    "TC17c",
    1_000_000,
    negativeAmountTxns,
    { kind: "throw", target: "findOverdraftIds", mustContain: ["txn T01:", "amount"] },
    check,
  );

  const stringAmountTxns = [
    makeTxn("T01", "CREDIT", "100000" as unknown as number, "SUCCESS"),
  ];
  runStatementCase(
    "TC18a",
    1_000_000,
    stringAmountTxns,
    { kind: "throw", target: "summarize", mustContain: ["txn T01:", "amount"] },
    check,
  );
  runStatementCase(
    "TC18b",
    1_000_000,
    stringAmountTxns,
    { kind: "throw", target: "runningBalance", mustContain: ["txn T01:", "amount"] },
    check,
  );
  runStatementCase(
    "TC18c",
    1_000_000,
    stringAmountTxns,
    { kind: "throw", target: "findOverdraftIds", mustContain: ["txn T01:", "amount"] },
    check,
  );

  // TC19a/b/c (Q12): vừa status lạ ("PENDING") vừa amount = 0 -> ưu tiên báo lỗi `status` trước
  const pendingAndZeroAmountTxns = [
    makeTxn("T01", "CREDIT", 0, "PENDING" as unknown as TxnStatus),
  ];
  runStatementCase(
    "TC19a",
    1_000_000,
    pendingAndZeroAmountTxns,
    { kind: "throw", target: "summarize", mustContain: ["txn T01:", "status"] },
    check,
  );
  runStatementCase(
    "TC19b",
    1_000_000,
    pendingAndZeroAmountTxns,
    { kind: "throw", target: "runningBalance", mustContain: ["txn T01:", "status"] },
    check,
  );
  runStatementCase(
    "TC19c",
    1_000_000,
    pendingAndZeroAmountTxns,
    { kind: "throw", target: "findOverdraftIds", mustContain: ["txn T01:", "status"] },
    check,
  );
  // TC23: 4 giao dịch (1 FAILED) -> { CREDIT: 210_000, DEBIT: 200_000 }
runTotalsCase(
  "TC23",
  [
    makeTxn("T01", "CREDIT", 120_000, "SUCCESS"),
    makeTxn("T02", "CREDIT", 90_000, "SUCCESS"),
    makeTxn("T03", "DEBIT", 200_000, "SUCCESS"),
    makeTxn("T04", "DEBIT", 50_000, "FAILED"),
  ],
  { kind: "totals", value: { CREDIT: 210_000, DEBIT: 200_000 } },
  check,
);

// TC24a: mảng rỗng -> { CREDIT: 0, DEBIT: 0 }
runTotalsCase(
  "TC24a",
  [],
  { kind: "totals", value: { CREDIT: 0, DEBIT: 0 } },
  check,
);

// TC24b: toàn bộ giao dịch FAILED -> { CREDIT: 0, DEBIT: 0 }
runTotalsCase(
  "TC24b",
  [
    makeTxn("T01", "CREDIT", 100_000, "FAILED"),
    makeTxn("T02", "DEBIT", 75_000, "FAILED"),
  ],
  { kind: "totals", value: { CREDIT: 0, DEBIT: 0 } },
  check,
);

// TC36b: dữ liệu bẩn -> validateTxns ném lỗi
runTotalsCase(
  "TC36b",
  [makeTxn("T01", "CREDIT", -10_000, "SUCCESS")],
  { kind: "throws", tokens: ["T01"] },
  check,
);

  // TC34 (Q19, characterization test): openingBalance bẩn (NaN) + txns bẩn (T01 amount -10)
  // Gọi qua `summarize` (vì runner hiện chưa thêm target riêng cho validateStatementInput)
  // Kỳ vọng: báo lỗi `openingBalance` trước, KHÔNG chứa `"txn T01:"`
  const dirtyOpeningAndDirtyTxn = [
    makeTxn("T01", "CREDIT", -10, "SUCCESS"),
  ];
  // TC31 (S11): mảng không rỗng và không có giao dịch FAILED -> trả true
  runCleanStatementCase(
    "TC31",
    [
      makeTxn("T01", "CREDIT", 100_000, "SUCCESS"),
      makeTxn("T02", "DEBIT", 50_000, "SUCCESS"),
    ],
    { kind: "boolean", value: true },
    check,
  );

  // TC32 (S11): có giao dịch FAILED -> trả false
  runCleanStatementCase(
    "TC32",
    [
      makeTxn("T01", "CREDIT", 100_000, "SUCCESS"),
      makeTxn("T02", "DEBIT", 50_000, "FAILED"),
    ],
    { kind: "boolean", value: false },
    check,
  );

  // TC33 (S11, Q16): mảng rỗng -> trả false (phương án nguyên văn S11 = true)
  runCleanStatementCase(
    "TC33",
    [],
    { kind: "boolean", value: false },
    check,
  );
  runStatementCase(
    "TC34",
    Number.NaN,
    dirtyOpeningAndDirtyTxn,
    {
      kind: "throw",
      target: "summarize",
      mustContain: ["openingBalance"],
      mustNotContain: ["txn T01:"],
    },
    check,
  );
 // TC36c (Q19, Q01b): txns bẩn (amount âm) thì throw chứa "txn T01:" và "amount", giết M19
  runCleanStatementCase(
    "TC36c",
    [makeTxn("T01", "CREDIT", -10, "SUCCESS")],
    {
      kind: "throw",
      spec: { mustContain: ["txn T01:", "amount"] },
    },
    check,
  );
  // TC37 (S11, M33): giao dịch FAILED ở đầu mảng -> trả false (giết mutant đọc cuối mảng M33)
  runCleanStatementCase(
    "TC37",
    [
      makeTxn("T01", "DEBIT", 50_000, "FAILED"),
      makeTxn("T02", "CREDIT", 100_000, "SUCCESS"),
    ],
    { kind: "boolean", value: false },
    check,
  );
  endSuite();
}

let totalCases = 0;
let passedCases = 0;
let expectedTotal = 0;

runStatementSuite(
  (name, total) => {
    totalCases = 0;
    passedCases = 0;
    expectedTotal = total;
    console.log(`=== ${name} (expected: ${total}) ===`);
  },
  (pass, message) => {
    totalCases += 1;
    if (pass) passedCases += 1;
    console.log(message);
  },
  () => {
    const countMatched = totalCases === expectedTotal && totalCases > 0;
    const allPassed = passedCases === totalCases && totalCases > 0;

    console.log(`=== Passed ${passedCases}/${totalCases} (expected ${expectedTotal}) ===`);

    if (!countMatched || !allPassed) {
      const nodeProcess = (globalThis as { process?: { exitCode?: number } }).process;
      if (nodeProcess) {
        nodeProcess.exitCode = 1;
      }
      if (!countMatched) {
        console.error(`FAIL: ran ${totalCases} cases, expected ${expectedTotal}`);
      }
      if (!allPassed) {
        console.error(`FAIL: only ${passedCases}/${totalCases} cases passed`);
      }
    }
  },
);