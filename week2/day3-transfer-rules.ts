// ===== Cấu hình nghiệp vụ =====
const FEE_PERCENT = 0.05; // 0,05%
const MIN_FEE = 10_000; // 10.000 ₫
const VAT_PERCENT = 10; // 10%
const MAX_TRANSFER_AMOUNT = 500_000_000; // 500.000.000 ₫

// ===== Thông điệp kết quả =====
const MSG_VALID = "Giao dịch hợp lệ";
const MSG_EXCEED_LIMIT = "Số tiền vượt hạn mức giao dịch";
const MSG_INSUFFICIENT_BALANCE = "Số dư không đủ để thực hiện giao dịch";
const MSG_INVALID_AMOUNT = "Số tiền giao dịch phải lớn hơn 0"; // Đề xuất tạm, chờ BA xác nhận spec

// ===== Function helper dùng chung =====
function calculatePercentAmount(value: number, percent: number): number {
  return Math.round((value * percent) / 100);
}

// ===== Function nghiệp vụ =====
function calculateFee(amount: number): number {
  const percentFee = calculatePercentAmount(amount, FEE_PERCENT);
  return Math.max(percentFee, MIN_FEE);
}

function calculateVat(fee: number): number {
  return calculatePercentAmount(fee, VAT_PERCENT);
}

function calculateTotalDebit(amount: number): number {
  const fee = calculateFee(amount);
  const vat = calculateVat(fee);
  return amount + fee + vat;
}

function isEnoughBalance(balance: number, amount: number): boolean {
  return calculateTotalDebit(amount) <= balance;
}

function isWithinLimit(amount: number): boolean {
  return amount <= MAX_TRANSFER_AMOUNT;
}

function validateTransfer(
  balance: number,
  amount: number
): { valid: boolean; message: string } {
  if (!(Number.isFinite(amount) && amount > 0)) {
    return { valid: false, message: MSG_INVALID_AMOUNT };
  }

  if (!isWithinLimit(amount)) {
    return { valid: false, message: MSG_EXCEED_LIMIT };
  }

  if (!isEnoughBalance(balance, amount)) {
    return { valid: false, message: MSG_INSUFFICIENT_BALANCE };
  }

  return { valid: true, message: MSG_VALID };
}

// ===== Function kiểm tra & ghi nhận kết quả =====
type TestValue = number | boolean | string;

let passedCount = 0;
let totalCount = 0;

function check(testName: string, expected: TestValue, actual: TestValue): boolean {
  totalCount++;
  const passed = expected === actual;
  if (passed) {
    passedCount++;
  }

  const formatVal = (v: TestValue) =>
    typeof v === "number" ? v.toLocaleString("vi-VN") : String(v);

  console.log(
    `${passed ? "PASSED" : "FAILED"} | ${testName} | Expected: ${formatVal(expected)} | Actual: ${formatVal(actual)}`
  );
  return passed;
}

// ===== Retest giá trị biên & bất hợp lệ (0, -1_000_000, NaN, Infinity) =====
const invalidBalance = 100_000_000;

const retestZero = validateTransfer(invalidBalance, 0);
check("Retest amount = 0 - valid", false, retestZero.valid);
check("Retest amount = 0 - message", MSG_INVALID_AMOUNT, retestZero.message);

const retestNegative = validateTransfer(invalidBalance, -1_000_000);
check("Retest amount = -1.000.000 - valid", false, retestNegative.valid);
check("Retest amount = -1.000.000 - message", MSG_INVALID_AMOUNT, retestNegative.message);

const retestNaN = validateTransfer(invalidBalance, Number.NaN);
check("Retest amount = NaN - valid", false, retestNaN.valid);
check("Retest amount = NaN - message", MSG_INVALID_AMOUNT, retestNaN.message);

const retestInfinity = validateTransfer(invalidBalance, Number.POSITIVE_INFINITY);
check("Retest amount = Infinity - valid", false, retestInfinity.valid);
check("Retest amount = Infinity - message", MSG_INVALID_AMOUNT, retestInfinity.message);

// ===== Regression & Validation TC01 - TC07 =====
// TC01: Số dư 125.500.000, Số tiền 50.000.000
const tc01Amount = 50_000_000;
check("TC01 - Phí theo tỷ lệ phần trăm", 25_000, calculateFee(tc01Amount));
check("TC01 - VAT tính trên phí", 2_500, calculateVat(25_000));
check("TC01 - Tổng trừ gồm tiền, phí và VAT", 50_027_500, calculateTotalDebit(tc01Amount));
check("TC01 - Đủ số dư khi số dư lớn hơn tổng trừ", true, isEnoughBalance(125_500_000, tc01Amount));
check("TC01 - Trong hạn mức khi số tiền nhỏ hơn hạn mức", true, isWithinLimit(tc01Amount));
const tc01Validate = validateTransfer(125_500_000, tc01Amount);
check("TC01 - validateTransfer valid", true, tc01Validate.valid);
check("TC01 - validateTransfer message", MSG_VALID, tc01Validate.message);

// TC02: Số dư 125.500.000, Số tiền 2.000.000 (phí tối thiểu)
const tc02Amount = 2_000_000;
check("TC02 - Phí áp dụng mức tối thiểu", 10_000, calculateFee(tc02Amount));
check("TC02 - VAT tính trên phí tối thiểu", 1_000, calculateVat(10_000));
check("TC02 - Tổng trừ gồm tiền, phí và VAT", 2_011_000, calculateTotalDebit(tc02Amount));
check("TC02 - Đủ số dư khi số dư lớn hơn tổng trừ", true, isEnoughBalance(125_500_000, tc02Amount));
check("TC02 - Trong hạn mức khi số tiền nhỏ hơn hạn mức", true, isWithinLimit(tc02Amount));
const tc02Validate = validateTransfer(125_500_000, tc02Amount);
check("TC02 - validateTransfer valid", true, tc02Validate.valid);
check("TC02 - validateTransfer message", MSG_VALID, tc02Validate.message);

// TC03 & TC04: Biên điều kiện đủ số dư (số tiền 10.000.000 -> tổng trừ 10.011.000)
const tc0304Amount = 10_000_000;
check("TC03 - Đủ số dư khi tổng trừ bằng số dư", true, isEnoughBalance(10_011_000, tc0304Amount));
const tc03Validate = validateTransfer(10_011_000, tc0304Amount);
check("TC03 - validateTransfer valid", true, tc03Validate.valid);
check("TC03 - validateTransfer message", MSG_VALID, tc03Validate.message);

check("TC04 - Không đủ số dư khi tổng trừ lớn hơn số dư", false, isEnoughBalance(10_010_999, tc0304Amount));
const tc04Validate = validateTransfer(10_010_999, tc0304Amount);
check("TC04 - validateTransfer valid", false, tc04Validate.valid);
check("TC04 - validateTransfer message", MSG_INSUFFICIENT_BALANCE, tc04Validate.message);

// TC05 & TC06: Biên hạn mức giao dịch (500.000.000 vs 500.000.001, số dư 900.000.000)
const tc05Amount = 500_000_000;
check("TC05 - Phí theo tỷ lệ phần trăm tại biên hạn mức", 250_000, calculateFee(tc05Amount));
check("TC05 - VAT tính trên phí tại biên hạn mức", 25_000, calculateVat(250_000));
check("TC05 - Tổng trừ tại biên hạn mức", 500_275_000, calculateTotalDebit(tc05Amount));
check("TC05 - Đủ số dư khi số dư lớn hơn tổng trừ", true, isEnoughBalance(900_000_000, tc05Amount));
check("TC05 - Trong hạn mức khi số tiền bằng hạn mức", true, isWithinLimit(tc05Amount));
const tc05Validate = validateTransfer(900_000_000, tc05Amount);
check("TC05 - validateTransfer valid", true, tc05Validate.valid);
check("TC05 - validateTransfer message", MSG_VALID, tc05Validate.message);

const tc06Amount = 500_000_001;
check("TC06 - Phí theo tỷ lệ phần trăm vượt hạn mức", 250_000, calculateFee(tc06Amount));
check("TC06 - VAT tính trên phí vượt hạn mức", 25_000, calculateVat(250_000));
check("TC06 - Tổng trừ khi vượt hạn mức", 500_275_001, calculateTotalDebit(tc06Amount));
check("TC06 - Đủ số dư khi số dư lớn hơn tổng trừ", true, isEnoughBalance(900_000_000, tc06Amount));
check("TC06 - Vượt hạn mức khi số tiền lớn hơn hạn mức", false, isWithinLimit(tc06Amount));
const tc06Validate = validateTransfer(900_000_000, tc06Amount);
check("TC06 - validateTransfer valid", false, tc06Validate.valid);
check("TC06 - validateTransfer message", MSG_EXCEED_LIMIT, tc06Validate.message);

// TC07: Số dư 100.000.000, Số tiền 600.000.000 -> vừa thiếu số dư vừa vượt hạn mức
const tc07Amount = 600_000_000;
check("TC07 - Không đủ số dư khi số dư nhỏ hơn tổng trừ", false, isEnoughBalance(100_000_000, tc07Amount));
check("TC07 - Vượt hạn mức khi số tiền lớn hơn hạn mức", false, isWithinLimit(tc07Amount));
const tc07Validate = validateTransfer(100_000_000, tc07Amount);
check("TC07 - validateTransfer valid", false, tc07Validate.valid);
check("TC07 - validateTransfer message", MSG_EXCEED_LIMIT, tc07Validate.message);

// ===== In tổng kết =====
console.log(`\nTổng kết: ${passedCount}/${totalCount} PASSED`);