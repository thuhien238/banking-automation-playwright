// week-02/transfer-rules.ts

// ===== Hằng số Business Rule =====
const MIN_AMOUNT: number = 10_000;          // mức giao dịch tối thiểu (R3)
const MAX_TXN_AMOUNT: number = 50_000_000;  // hạn mức tối đa mỗi giao dịch (R4)
const MAX_DAILY_AMOUNT: number = 100_000_000; // hạn mức tối đa trong ngày (R5)
const MAX_FREE_FEE_AMOUNT: number = 2_000_000; // hạn mức tối đa được miễn phí (R6)
const TRANSFER_FEE: number = 3_300;         // phí chuyển tiền khi vượt mức miễn phí (R6)
const MIN_SMART_OTP_AMOUNT: number = 10_000_000; // ngưỡng tối thiểu áp dụng Smart OTP (R7)

// ===== Message =====
const MSG_LOCKED = "Tài khoản đang bị khoá";
const MSG_INVALID = "Số tiền không hợp lệ";
const MSG_BELOW_MIN = `Số tiền tối thiểu là ${MIN_AMOUNT.toLocaleString("vi-VN")} ₫`;
const MSG_OVER_TXN_LIMIT = "Vượt hạn mức mỗi giao dịch";
const MSG_OVER_DAILY_LIMIT = "Vượt hạn mức trong ngày";
const MSG_INSUFFICIENT = "Số dư không đủ";
const MSG_OK = "Giao dịch hợp lệ";

// ===== Type & Interface =====
type AccountStatus = "ACTIVE" | "LOCKED";
type OtpType = "SMS OTP" | "Smart OTP" | "NONE";

interface TransferTestCase {
  id: string;
  accountStatus: AccountStatus;
  balance: number;
  dailyUsed: number;
  amountText: string;
  expectedMessage: string;
  expectedFee: number;
  expectedOtp: OtpType;
  expectedBalanceAfter: number;
}

interface TransferRuleResult {
  actualMessage: string;
  actualFee: number;
  actualOtp: OtpType;
  actualBalanceAfter: number;
}

// ===== Danh sách 21 Test Case =====
const TEST_CASES: TransferTestCase[] = [
  { id: "TC01", accountStatus: "LOCKED", balance: 30_000_000, dailyUsed: 0, amountText: "5000000", expectedMessage: MSG_LOCKED, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 30_000_000 },
  { id: "TC02", accountStatus: "LOCKED", balance: 100, dailyUsed: 99_000_000, amountText: "", expectedMessage: MSG_LOCKED, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 100 },
  { id: "TC03", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "", expectedMessage: MSG_INVALID, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 30_000_000 },
  { id: "TC04", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "   ", expectedMessage: MSG_INVALID, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 30_000_000 },
  { id: "TC05", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "5.000.000", expectedMessage: MSG_INVALID, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 30_000_000 },
  { id: "TC06", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "abc", expectedMessage: MSG_INVALID, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 30_000_000 },
  { id: "TC07", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "-50000", expectedMessage: MSG_INVALID, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 30_000_000 },
  { id: "TC08", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "9999", expectedMessage: MSG_BELOW_MIN, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 30_000_000 },
  { id: "TC09", accountStatus: "ACTIVE", balance: 100_000_000, dailyUsed: 0, amountText: "50000000", expectedMessage: MSG_OK, expectedFee: 3_300, expectedOtp: "Smart OTP", expectedBalanceAfter: 49_996_700 },
  { id: "TC10", accountStatus: "ACTIVE", balance: 100_000_000, dailyUsed: 0, amountText: "50000001", expectedMessage: MSG_OVER_TXN_LIMIT, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 100_000_000 },
  { id: "TC11", accountStatus: "ACTIVE", balance: 100_000_000, dailyUsed: 60_000_000, amountText: "40000001", expectedMessage: MSG_OVER_DAILY_LIMIT, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 100_000_000 },
  { id: "TC12", accountStatus: "ACTIVE", balance: 50_000_000, dailyUsed: 80_000_000, amountText: "20000000", expectedMessage: MSG_OK, expectedFee: 3_300, expectedOtp: "Smart OTP", expectedBalanceAfter: 29_996_700 },
  { id: "TC13", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "10000", expectedMessage: MSG_OK, expectedFee: 0, expectedOtp: "SMS OTP", expectedBalanceAfter: 29_990_000 },
  { id: "TC14", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "2000000", expectedMessage: MSG_OK, expectedFee: 0, expectedOtp: "SMS OTP", expectedBalanceAfter: 28_000_000 },
  { id: "TC15", accountStatus: "ACTIVE", balance: 2_003_301, dailyUsed: 0, amountText: "2000001", expectedMessage: MSG_OK, expectedFee: 3_300, expectedOtp: "SMS OTP", expectedBalanceAfter: 0 },
  { id: "TC16", accountStatus: "ACTIVE", balance: 2_003_300, dailyUsed: 0, amountText: "2000001", expectedMessage: MSG_INSUFFICIENT, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 2_003_300 },
  { id: "TC17", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "5000000", expectedMessage: MSG_OK, expectedFee: 3_300, expectedOtp: "SMS OTP", expectedBalanceAfter: 24_996_700 },
  { id: "TC18", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "9999999", expectedMessage: MSG_OK, expectedFee: 3_300, expectedOtp: "SMS OTP", expectedBalanceAfter: 19_996_701 },
  { id: "TC19", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "10000000", expectedMessage: MSG_OK, expectedFee: 3_300, expectedOtp: "Smart OTP", expectedBalanceAfter: 19_996_700 },
  { id: "TC20", accountStatus: "ACTIVE", balance: 30_000_000, dailyUsed: 0, amountText: "20000000", expectedMessage: MSG_OK, expectedFee: 3_300, expectedOtp: "Smart OTP", expectedBalanceAfter: 9_996_700 },
  { id: "TC21", accountStatus: "ACTIVE", balance: 20_000_000, dailyUsed: 0, amountText: "60000000", expectedMessage: MSG_OVER_TXN_LIMIT, expectedFee: 0, expectedOtp: "NONE", expectedBalanceAfter: 20_000_000 },
];

// ===== Hàm kiểm tra định dạng số tiền nhập từ UI (R2) =====
function isValidAmountFormat(amountText: string): boolean {
  const trimmedAmount = amountText.trim();
  // Chỉ chấp nhận chuỗi gồm 1 hoặc nhiều chữ số 0-9 từ đầu đến cuối
  return /^\d+$/.test(trimmedAmount);
}

// ===== Hàm đánh giá giao dịch theo thứ tự R1 -> R7 =====
function runTransferRule(tc: TransferTestCase): TransferRuleResult {
  // Giá trị mặc định cho trường hợp giao dịch bị từ chối ở R1-R6
  let actualMessage: string;
  let actualFee: number = 0;
  let actualOtp: OtpType = "NONE";
  let actualBalanceAfter: number = tc.balance;

  const isValidFormat = isValidAmountFormat(tc.amountText);
  // Chỉ ép số khi định dạng hợp lệ để tránh so sánh sai trên NaN
  const parsedAmount = isValidFormat ? Number(tc.amountText.trim()) : NaN;

  if (tc.accountStatus === "LOCKED") {
    // R1 - kiểm tra trạng thái tài khoản
    actualMessage = MSG_LOCKED;
  } else if (!isValidFormat) {
    // R2 - kiểm tra định dạng chuỗi số tiền
    actualMessage = MSG_INVALID;
  } else if (parsedAmount < MIN_AMOUNT) {
    // R3 - kiểm tra biên dưới mỗi giao dịch
    actualMessage = MSG_BELOW_MIN;
  } else if (parsedAmount > MAX_TXN_AMOUNT) {
    // R4 - kiểm tra biên trên mỗi giao dịch
    actualMessage = MSG_OVER_TXN_LIMIT;
  } else if (tc.dailyUsed + parsedAmount > MAX_DAILY_AMOUNT) {
    // R5 - kiểm tra tổng hạn mức trong ngày
    actualMessage = MSG_OVER_DAILY_LIMIT;
  } else {
    // R6 - tính phí và kiểm tra đủ số dư (số tiền + phí <= số dư)
    const amount = parsedAmount;
    const fee = amount <= MAX_FREE_FEE_AMOUNT ? 0 : TRANSFER_FEE;

    if (amount + fee > tc.balance) {
      actualMessage = MSG_INSUFFICIENT;
    } else {
      // R7 - giao dịch hợp lệ: chốt phí, loại OTP và số dư sau giao dịch
      actualMessage = MSG_OK;
      actualFee = fee;
      actualOtp = amount >= MIN_SMART_OTP_AMOUNT ? "Smart OTP" : "SMS OTP";
      actualBalanceAfter = tc.balance - amount - fee;
    }
  }

  return { actualMessage, actualFee, actualOtp, actualBalanceAfter };
}

// ===== Chạy toàn bộ 21 test case và đối chiếu expected =====
let passedCount: number = 0;
let failedCount: number = 0;

for (let i = 0; i < TEST_CASES.length; i++) {
  const tc = TEST_CASES[i];
  const res = runTransferRule(tc);

  const isMessageMatch = res.actualMessage === tc.expectedMessage;
  const isFeeMatch = res.actualFee === tc.expectedFee;
  const isOtpMatch = res.actualOtp === tc.expectedOtp;
  const isBalanceMatch = res.actualBalanceAfter === tc.expectedBalanceAfter;

  const isPass = isMessageMatch && isFeeMatch && isOtpMatch && isBalanceMatch;

  if (isPass) {
    passedCount = passedCount+ 1;
    console.log("PASS -", tc.id, "|", res.actualMessage, "| fee:", res.actualFee, "| otp:", res.actualOtp, "| after:", res.actualBalanceAfter);
  } else {
    failedCount = failedCount + 1;
    console.log("FAIL -", tc.id);
    console.log("  Expected:", tc.expectedMessage, "|", tc.expectedFee, "|", tc.expectedOtp, "|", tc.expectedBalanceAfter);
    console.log("  Actual  :", res.actualMessage, "|", res.actualFee, "|", res.actualOtp, "|", res.actualBalanceAfter);
  }
}

// Invariant: mọi test case trong TEST_CASES đều phải được phân loại vào đúng 1 trong 2 nhóm PASS hoặc FAIL
if (passedCount + failedCount !== TEST_CASES.length) {
  console.warn(
    "CẢNH BÁO INVARIANT: passedCount + failedCount =",
    passedCount + failedCount,
    "nhưng TEST_CASES.length =",
    TEST_CASES.length
  );
}

console.log("========================================");
console.log("Tổng số test case:", TEST_CASES.length);
console.log("Số case PASS:", passedCount);
console.log("Số case FAIL:", failedCount);