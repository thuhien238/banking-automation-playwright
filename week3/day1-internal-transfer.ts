// =====================================================================
// day1-internal-transfer.ts – Tuần 3, Buổi 1 (30/11/2026)
// Chuyển khoản nội bộ v1.0: type/interface, immutability, 23 TC, runner
// Chạy: npx tsx day1-internal-transfer.ts  →  kiểm tra exit code: echo $?
// =====================================================================

// ---------------------------------------------------------------------
// PHẦN 1. KIỂU DỮ LIỆU (TYPE / INTERFACE)
// ---------------------------------------------------------------------

// Union literal: trạng thái TK chỉ được là 1 trong 3 giá trị (Q03); gõ "FROZEN" sẽ lỗi TS2322
export type AccountStatus = "ACTIVE" | "LOCKED" | "CLOSED";

// Union literal: mã lỗi nghiệp vụ ứng với R0 → R4
export type ErrorCode = "E00" | "E01" | "E02" | "E03" | "E04";

// Hình dạng (shape) của một tài khoản ngân hàng
export interface Account {
  readonly accountNumber: string; // readonly: số TK do hệ thống sinh, không được đổi (gán lại → TS2540)
  ownerName: string;              // Tên chủ TK (không dùng trong rule, giữ để giống dữ liệu thật)
  readonly balance: number;       // readonly: chặn mutate trực tiếp ở compile-time (M1); lách bằng `as` vẫn được → cần TC runtime
  status: AccountStatus;          // Trạng thái, bị ràng buộc bởi union ở trên
  nickname?: string;              // Optional (?): có thể không có → đọc ra undefined
}

// Dữ liệu đầu vào của một lệnh chuyển khoản
export interface TransferRequest {
  readonly fromAccount: Account; // readonly chỉ chặn tráo cả object (req.fromAccount = x), KHÔNG chặn sửa field bên trong
  readonly toAccount: Account;   // Tương tự cho TK đích
  readonly amount: number;       // Số tiền (VND, số nguyên); runtime vẫn có thể nhận string từ API (TC10)
}

// Kết quả khi chuyển khoản thành công (Q08)
export interface TransferSuccess {
  readonly success: true;        // Discriminant: literal true để TypeScript phân biệt 2 nhánh
  readonly fromAccount: Account; // Object TK nguồn MỚI sau khi trừ tiền (không phải object input)
  readonly toAccount: Account;   // Object TK đích MỚI sau khi cộng tiền
}

// Kết quả khi chuyển khoản thất bại (vi phạm một trong R0 → R4)
export interface TransferFailure {
  readonly success: false;       // Discriminant: literal false
  readonly code: ErrorCode;      // Mã lỗi; TransferSuccess không có field này (Q08)
  readonly message: string;      // Thông báo lỗi lấy từ ERROR_MESSAGES
}

// Discriminated union: kết quả chỉ có thể là MỘT trong hai nhánh trên
export type TransferResult = TransferSuccess | TransferFailure;

// ---------------------------------------------------------------------
// PHẦN 2. HẰNG SỐ
// ---------------------------------------------------------------------

// Record<ErrorCode, string>: bắt buộc có đủ 5 key; thiếu hoặc thừa key → lỗi compile
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  E00: "Số tiền không hợp lệ",            // R0
  E01: "Tài khoản nguồn không hoạt động", // R1
  E02: "Tài khoản đích đã đóng",          // R2
  E03: "Không thể chuyển cho chính mình", // R3
  E04: "Số dư không đủ",                  // R4
};

// Known limitation: ERROR_MESSAGES dùng chung cho code và test (test oracle không độc lập về câu chữ)

const ACC_PRIMARY = "0123456789";                    // Số TK dùng làm TK nguồn trong hầu hết TC
const ACC_SECONDARY = "9876543210";                  // Số TK dùng làm TK đích hợp lệ
const ACC_PRIMARY_TRAILING_SPACE = `${ACC_PRIMARY} `; // Cố ý có 1 dấu cách cuối để test so sánh === (Q04, TC15)

// ---------------------------------------------------------------------
// PHẦN 3. CODE NGHIỆP VỤ (SYSTEM UNDER TEST)
// ---------------------------------------------------------------------

// Tạo object TransferFailure chuẩn từ ErrorCode (tránh lặp code và message ở từng nhánh)
function fail(code: ErrorCode): TransferFailure { // Kiểu trả về hẹp: chắc chắn là TransferFailure
  return {
    success: false,               // Nhánh thất bại
    code,                         // Viết tắt của code: code
    message: ERROR_MESSAGES[code], // Lấy message theo mã lỗi
  };
}

// Hàm chuyển khoản nội bộ: kiểm tra R0 → R4 theo đúng thứ tự, trả object mới, không sửa input
export function transfer(req: TransferRequest): TransferResult {
  const { fromAccount, toAccount, amount } = req; // Destructuring: chỉ copy THAM CHIẾU, không copy object

  // R0: number, safe integer, > 0; không tự ép kiểu string (Q01, Q02)
  // (typeof thừa vì Number.isSafeInteger("5000000") đã false → M6 là equivalent mutant; giữ để thể hiện ý đồ)
  if (typeof amount !== "number" || !Number.isSafeInteger(amount) || amount <= 0) {
    return fail("E00"); // Early return: dừng ngay, không kiểm rule sau
  }

  // R1: TK nguồn phải ACTIVE; LOCKED hoặc CLOSED đều E01 (Q03)
  if (fromAccount.status !== "ACTIVE") {
    return fail("E01");
  }

  // R2: TK đích không được CLOSED; LOCKED vẫn nhận tiền (Q10)
  if (toAccount.status === "CLOSED") {
    return fail("E02");
  }

  // R3: không chuyển cho chính mình; so chính xác bằng ===, không trim (Q04)
  if (fromAccount.accountNumber === toAccount.accountNumber) {
    return fail("E03");
  }

  // R4: không thấu chi; số dư nguồn phải >= amount (Q05)
  if (fromAccount.balance < amount) {
    return fail("E04");
  }

  // Immutable update: spread copy các field tầng 1 sang object MỚI, rồi ghi đè balance
  const nextFromAccount: Account = {             // Annotation : Account giúp bắt lỗi gõ nhầm tên field
    ...fromAccount,                              // Copy accountNumber, ownerName, status... của TK NGUỒN
    balance: fromAccount.balance - amount,       // Số dư mới = số dư cũ - số tiền
  };

  const nextToAccount: Account = {
    ...toAccount,                                // Phải là ...toAccount (spread nhầm ...fromAccount = mutant M5)
    balance: toAccount.balance + amount,         // Số dư mới = số dư cũ + số tiền
  };

  return {
    success: true,             // Nhánh thành công
    fromAccount: nextFromAccount, // Trả object mới, object input giữ nguyên
    toAccount: nextToAccount,
  };
}

// ---------------------------------------------------------------------
// PHẦN 4. HELPER CHO TEST
// ---------------------------------------------------------------------

// Type predicate (r is TransferFailure): nếu hàm trả true thì TypeScript thu hẹp r về TransferFailure
// (nếu khai báo `: boolean` thì TypeScript "quên" và báo TS2339 khi đọc r.code)
function isFailure(r: TransferResult): r is TransferFailure {
  return !r.success;
}

// Tạo dữ liệu test (test data builder) với default parameter cho gọn
function makeAccount(
  accountNumber: string,              // Số TK
  balance: number,                    // Số dư ban đầu
  status: AccountStatus = "ACTIVE",   // Mặc định ACTIVE nếu không truyền
  ownerName = "NGUYEN THI HIEN",      // Mặc định tên chủ TK
): Account {
  return { accountNumber, ownerName, balance, status }; // Mỗi lần gọi tạo object MỚI → các TC không dùng chung dữ liệu
}

// Hiển thị giá trị trong message lỗi: string thì bọc ngoặc kép để thấy khoảng trắng (TC15)
// Chỉ dùng JSON.stringify cho string vì JSON.stringify(NaN) ra "null" (known limitation tuần 2)
function formatValue(value: unknown): string {
  return typeof value === "string" ? JSON.stringify(value) : String(value); // "0123456789 " thay vì 0123456789
}

// So sánh actual với expected; sai thì throw kèm nhãn để biết TC nào, field nào
function assertEqual<T>(actual: T, expected: T, label: string): void { // <T>: generic, 2 giá trị phải cùng kiểu
  if (!Object.is(actual, expected)) { // Object.is: NaN bằng NaN (khác ===)
    throw new Error(`${label} | expected: ${formatValue(expected)} | actual: ${formatValue(actual)}`);
  }
}

// Expected cho TC thành công: cần số dư sau của 2 TK
interface ExpectSuccess {
  success: true;
  fromBalance: number;
  toBalance: number;
}

// Expected cho TC thất bại: chỉ cần mã lỗi (message suy ra từ ERROR_MESSAGES)
interface ExpectFailure {
  success: false;
  code: ErrorCode;
}

// Expected cũng là discriminated union, cùng "hình dạng" với TransferResult
type ExpectedOutcome = ExpectSuccess | ExpectFailure;

// Chạy 1 TC: gọi transfer, kiểm immutability, so kết quả với expected, báo PASS/FAIL qua check
function runCase(
  id: string,                                       // ID TC, ví dụ "TC01"
  req: TransferRequest,                             // Input
  expected: ExpectedOutcome,                        // Expected từ bảng
  check: (pass: boolean, message: string) => void,  // Callback ghi nhận kết quả (do runner truyền vào)
): void {
  // Lưu CON SỐ (không lưu object) trước khi gọi hàm; lưu object thì input bị sửa, bản lưu cũng đổi theo
  const fromBeforeBalance = req.fromAccount.balance;
  const toBeforeBalance = req.toAccount.balance;
  const fromBeforeStatus = req.fromAccount.status;
  const toBeforeStatus = req.toAccount.status;

  try { // Bắt lỗi để 1 TC hỏng không làm dừng cả suite
    const res = transfer(req); // Gọi hàm cần test

    // Immutability: input phải giữ nguyên ở CẢ nhánh thành công và thất bại (giết M1)
    assertEqual(req.fromAccount.balance, fromBeforeBalance, `${id}: fromAccount.balance mutated`);
    assertEqual(req.toAccount.balance, toBeforeBalance, `${id}: toAccount.balance mutated`);
    assertEqual(req.fromAccount.status, fromBeforeStatus, `${id}: fromAccount.status mutated`);
    assertEqual(req.toAccount.status, toBeforeStatus, `${id}: toAccount.status mutated`);

    if (isFailure(res)) { // Từ đây TypeScript biết res là TransferFailure
      if (expected.success) { // Kỳ vọng thành công mà lại thất bại
        throw new Error(`${id}: expected success but got ${res.code}`);
      }
      assertEqual(res.code, expected.code, `${id}: error code`);                             // Đúng mã lỗi (thứ tự rule)
      assertEqual(res.message, ERROR_MESSAGES[expected.code], `${id}: error message`);       // Đúng message
    } else { // Từ đây TypeScript biết res là TransferSuccess
      if (!expected.success) { // Kỳ vọng thất bại mà lại thành công
        throw new Error(`${id}: expected failure ${expected.code} but got success`);
      }
      // "Danh tính" của object trả về phải đúng (giết M5 copy-paste ...fromAccount)
      assertEqual(
        res.fromAccount.accountNumber,
        req.fromAccount.accountNumber,
        `${id}: res.fromAccount.accountNumber mismatch`,
      );
      assertEqual(
        res.toAccount.accountNumber,
        req.toAccount.accountNumber,
        `${id}: res.toAccount.accountNumber mismatch`,
      );
      // Số dư sau giao dịch đúng như bảng expected
      assertEqual(res.fromAccount.balance, expected.fromBalance, `${id}: res.fromAccount.balance`);
      assertEqual(res.toAccount.balance, expected.toBalance, `${id}: res.toAccount.balance`);
      // Object trả về phải là object MỚI (khác tham chiếu với input)
      assertEqual(
        res.fromAccount === req.fromAccount,
        false,
        `${id}: res.fromAccount must be a new object reference`,
      );
      assertEqual(
        res.toAccount === req.toAccount,
        false,
        `${id}: res.toAccount must be a new object reference`,
      );
    }

    check(true, `${id} passed`); // Qua hết assertion → PASS
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err); // Lấy message an toàn (err có kiểu unknown)
    check(false, `${id} failed: ${msg}`);                         // Ghi nhận FAIL, suite chạy tiếp
  }
}

// ---------------------------------------------------------------------
// PHẦN 5. BỘ 23 TEST CASE (khớp bảng expected đã chốt)
// ---------------------------------------------------------------------

export function runTransferSuite(
  startSuite: (name: string, expectedTotal: number) => void, // Callback bắt đầu suite
  check: (pass: boolean, message: string) => void,           // Callback ghi nhận từng TC
  endSuite: () => void,                                       // Callback tổng kết + invariant
): void {
  const EXPECTED_TOTAL = 23; // Lấy từ BẢNG EXPECTED, không đếm từ code (để bắt TC bị thiếu)
  startSuite("Transfer v1.0 Suite", EXPECTED_TOTAL);

  // TC01 – Happy path: 10tr chuyển 3tr
  runCase("TC01", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: 3_000_000,
  }, { success: true, fromBalance: 7_000_000, toBalance: 5_000_000 }, check);

  // TC02 – Biên dưới hợp lệ R0: 1 ₫
  runCase("TC02", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: 1,
  }, { success: true, fromBalance: 9_999_999, toBalance: 2_000_001 }, check);

  // TC03 – Biên R4: chuyển đúng bằng số dư (giết M3)
  runCase("TC03", {
    fromAccount: makeAccount(ACC_PRIMARY, 5_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: 5_000_000,
  }, { success: true, fromBalance: 0, toBalance: 7_000_000 }, check);

  // TC04 – Biên R4: hơn số dư 1 ₫
  runCase("TC04", {
    fromAccount: makeAccount(ACC_PRIMARY, 5_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: 5_000_001,
  }, { success: false, code: "E04" }, check);

  // TC05 – TK đích LOCKED vẫn nhận tiền (Q10, giết M2)
  runCase("TC05", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "LOCKED"),
    amount: 1_000_000,
  }, { success: true, fromBalance: 9_000_000, toBalance: 3_000_000 }, check);

  // TC06 – Biên dưới không hợp lệ R0: 0 ₫
  runCase("TC06", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: 0,
  }, { success: false, code: "E00" }, check);

  // TC07 – EP số thập phân
  runCase("TC07", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: 100.5,
  }, { success: false, code: "E00" }, check);

  // TC08a – EP NaN
  runCase("TC08a", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: Number.NaN,
  }, { success: false, code: "E00" }, check);

  // TC08b – EP Infinity
  runCase("TC08b", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: Number.POSITIVE_INFINITY,
  }, { success: false, code: "E00" }, check);

  // TC09a – Biên không hợp lệ: MAX_SAFE_INTEGER + 1 (Q02)
  runCase("TC09a", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: Number.MAX_SAFE_INTEGER + 1,
  }, { success: false, code: "E00" }, check);

  // TC09b – Biên hợp lệ: MAX_SAFE_INTEGER qua R0, chạm R4
  runCase("TC09b", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: Number.MAX_SAFE_INTEGER,
  }, { success: false, code: "E04" }, check);

  // TC10 – String runtime (giả lập dữ liệu API): `as unknown as number` cố ý qua mặt compiler (Q01)
  runCase("TC10", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: "5000000" as unknown as number,
  }, { success: false, code: "E00" }, check);

  // TC11 – TK nguồn LOCKED
  runCase("TC11", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "LOCKED"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: 1_000_000,
  }, { success: false, code: "E01" }, check);

  // TC12 – TK nguồn CLOSED (all-values coverage, Q03)
  runCase("TC12", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "CLOSED"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: 1_000_000,
  }, { success: false, code: "E01" }, check);

  // TC13 – TK đích CLOSED
  runCase("TC13", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "CLOSED"),
    amount: 1_000_000,
  }, { success: false, code: "E02" }, check);

  // TC14 – Chuyển cho chính mình
  runCase("TC14", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    amount: 1_000_000,
  }, { success: false, code: "E03" }, check);

  // TC15 – Số TK đích có dấu cách cuối: khác nhau theo ===, phải thành công (Q04)
  runCase("TC15", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_PRIMARY_TRAILING_SPACE, 2_000_000, "ACTIVE"),
    amount: 1_000_000,
  }, { success: true, fromBalance: 9_000_000, toBalance: 3_000_000 }, check);

  // TC16 – Số dư nguồn âm (Q05)
  runCase("TC16", {
    fromAccount: makeAccount(ACC_PRIMARY, -500_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: 100_000,
  }, { success: false, code: "E04" }, check);

  // TC17 – Số tiền âm đơn lẻ (diagnosability, liên quan BUG-001 tuần 2)
  runCase("TC17", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: -100_000,
  }, { success: false, code: "E00" }, check);

  // TC18 – Xung đột cặp R0 + R1 → E00 thắng
  runCase("TC18", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "LOCKED"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "ACTIVE"),
    amount: -100,
  }, { success: false, code: "E00" }, check);

  // TC19 – Xung đột cặp R1 + R2 → E01 thắng (giết M4)
  runCase("TC19", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "LOCKED"),
    toAccount: makeAccount(ACC_SECONDARY, 2_000_000, "CLOSED"),
    amount: 1_000_000,
  }, { success: false, code: "E01" }, check);

  // TC20 – Xung đột cặp R2 + R3 → E02 thắng (defensive test: dữ liệu không nhất quán)
  runCase("TC20", {
    fromAccount: makeAccount(ACC_PRIMARY, 10_000_000, "ACTIVE"),
    toAccount: makeAccount(ACC_PRIMARY, 10_000_000, "CLOSED"),
    amount: 1_000_000,
  }, { success: false, code: "E02" }, check);

  // TC21 – Xung đột cặp R3 + R4 → E03 thắng (giết M4)
  runCase("TC21", {
    fromAccount: makeAccount(ACC_PRIMARY, 500_000, "ACTIVE"),
    toAccount: makeAccount(ACC_PRIMARY, 500_000, "ACTIVE"),
    amount: 2_000_000,
  }, { success: false, code: "E03" }, check);

  endSuite(); // Tổng kết và kiểm tra invariant
}

// ---------------------------------------------------------------------
// PHẦN 6. RUNNER: đếm kết quả, kiểm invariant, báo exit code cho hệ điều hành / CI
// ---------------------------------------------------------------------

let totalCases = 0;    // Số TC đã chạy
let passedCases = 0;   // Số TC PASS
let expectedTotal = 0; // Số TC kỳ vọng (từ bảng expected)

runTransferSuite(
  // startSuite: reset bộ đếm, in tiêu đề
  (name, total) => {
    totalCases = 0;
    passedCases = 0;
    expectedTotal = total;
    console.log(`=== ${name} (expected: ${total}) ===`);
  },
  // check: đếm và in kết quả từng TC
  (pass, message) => {
    totalCases += 1;
    if (pass) passedCases += 1;
    console.log(message);
  },
  // endSuite: invariant + exit code
  () => {
    const countMatched = totalCases === expectedTotal && totalCases > 0; // Đủ số TC (guard > 0 chặn 0/0 "xanh giả")
    const allPassed = passedCases === totalCases && totalCases > 0;      // Mọi TC đều PASS

    console.log(`=== Passed ${passedCases}/${totalCases} (expected ${expectedTotal}) ===`);

    if (!countMatched || !allPassed) {
      // exitCode = 1: báo FAIL cho OS/CI mà không in stack trace; truy cập qua globalThis để không cần @types/node
      const nodeProcess = (globalThis as { process?: { exitCode?: number } }).process;
      if (nodeProcess) {
        nodeProcess.exitCode = 1; // Không có dòng này: TC đỏ nhưng exit 0 → pipeline xanh giả (false green)
      }
      if (!countMatched) {
        console.error(`FAIL: ran ${totalCases} cases, expected ${expectedTotal}`); // Thiếu/thừa TC
      }
      if (!allPassed) {
        console.error(`FAIL: only ${passedCases}/${totalCases} cases passed`);    // Có TC FAIL
      }
    }
  },
);