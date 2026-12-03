// file: week02/can-transfer.ts

// 1. Hằng số biểu phí & hạn mức kênh 24/7 (đơn vị: đồng)
const FEE_FREE_THRESHOLD = 2_000_000;
const FEE_RATE = 0.0001; // 0.01%
const FEE_MIN = 5_500;
const FEE_MAX = 55_000;

const MIN_AMOUNT = 10_000;
const MAX_PER_TX = 50_000_000;
const MAX_DAILY_LIMIT = 100_000_000;

const EXPECTED_TABLE_A_COUNT = 8;
const EXPECTED_TABLE_B_COUNT = 16;

type TransferInput = {
  isActive: boolean;
  amount: number;
  usedToday: number;
  balance: number;
};

type TransferResult = {
  ok: boolean;
  code: string;
  fee: number;
};

// 2. Tính phí chuyển khoản theo biểu phí dùng chung
export function calcFee(amount: number): number {
  if (amount <= FEE_FREE_THRESHOLD) {
    return 0;
  }

  const rawFee = Math.round(amount * FEE_RATE);
  return Math.min(FEE_MAX, Math.max(FEE_MIN, rawFee));
}

// 3. Kiểm tra điều kiện chuyển khoản 24/7 theo thứ tự R0 -> R4
export function canTransfer({
  isActive,
  amount,
  usedToday,
  balance,
}: TransferInput): TransferResult {
  if (!isActive) {
    return { ok: false, code: "E00", fee: 0 };
  }

  if (!Number.isInteger(amount) || amount < MIN_AMOUNT) {
    return { ok: false, code: "E01", fee: 0 };
  }

  if (amount > MAX_PER_TX) {
    return { ok: false, code: "E02", fee: 0 };
  }

  if (usedToday + amount > MAX_DAILY_LIMIT) {
    return { ok: false, code: "E03", fee: 0 };
  }

  const fee = calcFee(amount);
  if (amount + fee > balance) {
    return { ok: false, code: "E04", fee: 0 };
  }

  return { ok: true, code: "OK", fee };
}

// 4. Hàm assert cho Bảng A và Bảng B
let passed = 0;
let failed = 0;

function check(tcId: string, expected: number, actual: number): boolean {
  const isPass = expected === actual;
  if (isPass) {
    passed++;
  } else {
    failed++;
  }
  console.log(
    `${tcId} | Expected: ${expected} | Actual: ${actual} | ${isPass ? "PASSED" : "FAILED"}`
  );
  return isPass;
}

function checkTransfer(
  tcId: string,
  expectedCode: string,
  expectedFee: number,
  input: TransferInput
): boolean {
  const actual = canTransfer(input);
  const isPass = actual.code === expectedCode && actual.fee === expectedFee;
  if (isPass) {
    passed++;
  } else {
    failed++;
  }
  console.log(
    `${tcId} | Expected: ${expectedCode} (fee=${expectedFee}) | Actual: ${actual.code} (fee=${actual.fee}) | ${isPass ? "PASSED" : "FAILED"}`
  );
  return isPass;
}

// 5. Chạy Bảng A (8 TC)
check("A01", 0, calcFee(2_000_000));
check("A02", 5_500, calcFee(2_000_001));
check("A03", 5_500, calcFee(55_000_000));
check("A04", 5_501, calcFee(55_010_000));
check("A05", 10_000, calcFee(100_000_000));
check("A06", 10_001, calcFee(100_005_000));
check("A07", 55_000, calcFee(550_000_000));
check("A08", 55_000, calcFee(550_010_000));

const tableATotal = passed + failed;
console.log(`Bảng A -> Tổng: ${tableATotal} | PASSED: ${passed} | FAILED: ${failed}`);
if (tableATotal !== EXPECTED_TABLE_A_COUNT) {
  console.warn(
    `CẢNH BÁO INVARIANT: Số TC đã chạy (${tableATotal}) khác kỳ vọng của Bảng A (${EXPECTED_TABLE_A_COUNT})!`
  );
}

// Reset bộ đếm trước khi chạy Bảng B
passed = 0;
failed = 0;

// 6. Chạy Bảng B (16 TC)
checkTransfer("B01", "E01", 0, { isActive: true, amount: 9_999, usedToday: 0, balance: 5_000_000 });
checkTransfer("B02", "OK", 0, { isActive: true, amount: 10_000, usedToday: 0, balance: 10_000 });
checkTransfer("B03", "OK", 0, { isActive: true, amount: 2_000_000, usedToday: 0, balance: 2_000_000 });
checkTransfer("B04", "OK", 5_500, { isActive: true, amount: 2_000_001, usedToday: 0, balance: 2_005_501 });
checkTransfer("B05", "OK", 5_500, { isActive: true, amount: 50_000_000, usedToday: 50_000_000, balance: 50_005_500 });
checkTransfer("B06", "E02", 0, { isActive: true, amount: 50_000_001, usedToday: 0, balance: 100_000_000 });
checkTransfer("B07", "OK", 5_500, { isActive: true, amount: 30_000_000, usedToday: 70_000_000, balance: 30_005_500 });
checkTransfer("B08", "E03", 0, { isActive: true, amount: 30_000_000, usedToday: 70_000_001, balance: 100_000_000 });
checkTransfer("B09", "OK", 5_500, { isActive: true, amount: 3_000_000, usedToday: 0, balance: 3_005_500 });
checkTransfer("B10", "E04", 0, { isActive: true, amount: 3_000_000, usedToday: 0, balance: 3_005_499 });
checkTransfer("B11", "E00", 0, { isActive: false, amount: 5_000, usedToday: 200_000_000, balance: 0 });
checkTransfer("B12", "E01", 0, { isActive: true, amount: 5_000, usedToday: 200_000_000, balance: 0 });
checkTransfer("B13", "E02", 0, { isActive: true, amount: 60_000_000, usedToday: 120_000_000, balance: 10_000 });
checkTransfer("B14", "E03", 0, { isActive: true, amount: 50_000_000, usedToday: 80_000_000, balance: 10_000 });
checkTransfer("B15", "E00", 0, { isActive: false, amount: 1_000_000, usedToday: 0, balance: 5_000_000 });
checkTransfer("B16", "E01", 0, { isActive: true, amount: 10_000.5, usedToday: 0, balance: 5_000_000 });

const tableBTotal = passed + failed;
console.log(`Bảng B -> Tổng: ${tableBTotal} | PASSED: ${passed} | FAILED: ${failed}`);
if (tableBTotal !== EXPECTED_TABLE_B_COUNT) {
  console.warn(
    `CẢNH BÁO INVARIANT: Số TC đã chạy (${tableBTotal}) khác kỳ vọng của Bảng B (${EXPECTED_TABLE_B_COUNT})!`
  );
}