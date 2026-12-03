// ===== Cấu hình =====
const INITIAL_BALANCE = 125500000;
const FEE_PERCENT = 0.05; // 0,05%
const MIN_FEE = 10000;
const VAT_PERCENT = 10;

// ===== Function nghiệp vụ =====
function calculateFee(amount: number): number {
  const percentFee = Math.round((amount * FEE_PERCENT) / 100);
  return Math.max(percentFee, MIN_FEE);
}

function calculateVat(fee: number): number {
  return Math.round((fee * VAT_PERCENT) / 100);
}

function calculateTotalDebit(amount: number): number {
  const fee = calculateFee(amount);
  const vat = calculateVat(fee);
  return amount + fee + vat;
}

function calculateBalanceAfter(initialBalance: number, amount: number): number {
  return initialBalance - calculateTotalDebit(amount);
}

// ===== Function kiểm tra =====
function check(testName: string, expected: number, actual: number): boolean {
  const passed = expected === actual;
  console.log(
    `${passed ? "PASSED" : "FAILED"} | ${testName} | Expected: ${expected.toLocaleString("vi-VN")} | Actual: ${actual.toLocaleString("vi-VN")}`
  );
  return passed;
}

// ===== Biến đếm kết quả test =====
let passedCount = 0;
let totalCount = 0;

function runTest(passed: boolean): void {
  totalCount++;
  if (passed) {
    passedCount++;
  }
}

// ===== Test cases (Expected lấy từ bảng) =====
// TC01: Số tiền 50.000.000
runTest(check("TC01 - Phí áp dụng (50.000.000)", 25000, calculateFee(50000000)));
runTest(check("TC01 - Số dư sau (50.000.000)", 75472500, calculateBalanceAfter(INITIAL_BALANCE, 50000000)));

// TC06: Số tiền 2.000.000
runTest(check("TC06 - Phí áp dụng (2.000.000)", 10000, calculateFee(2000000)));
runTest(check("TC06 - Số dư sau (2.000.000)", 123489000, calculateBalanceAfter(INITIAL_BALANCE, 2000000)));

// TC10: Số tiền 20.000.000 (biên phí % = tối thiểu)
runTest(check("TC10 - Phí áp dụng (20.000.000)", 10000, calculateFee(20000000)));
runTest(check("TC10 - Số dư sau (20.000.000)", 105489000, calculateBalanceAfter(INITIAL_BALANCE, 20000000)));

// TC11 mới: Số tiền 19.998.999 (sát dưới biên phí tối thiểu)
runTest(check("TC11 mới - Phí áp dụng (19.998.999)", 10000, calculateFee(19998999)));
runTest(check("TC11 mới - Số dư sau (19.998.999)", 105490001, calculateBalanceAfter(INITIAL_BALANCE, 19998999)));

// TC12: Số tiền 20.002.000 (sát trên biên phí tối thiểu)
runTest(check("TC12 - Phí áp dụng (20.002.000)", 10001, calculateFee(20002000)));
runTest(check("TC12 - Số dư sau (20.002.000)", 105486999, calculateBalanceAfter(INITIAL_BALANCE, 20002000)));

// ===== In tổng kết =====
console.log(`\nTổng kết: ${passedCount}/${totalCount} PASSED`);