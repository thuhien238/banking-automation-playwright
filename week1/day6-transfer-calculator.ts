// ==========================================
// DỮ LIỆU DÙNG CHUNG CỐ ĐỊNH & CẤU HÌNH NGHIỆP VỤ
// ==========================================
// Spec (Transfer Calculator v1.0):
// - Chỉ chấp nhận số tiền là số nguyên VND hợp lệ (> 0), không dấu phân cách hoặc dùng dấu phẩy "," ngăn cách hàng nghìn
//   (chuẩn chung với initialBalanceRaw = "125,500,000 ₫" và TC01 = "50,000,000 ₫").
// - Không hỗ trợ dấu chấm "." làm dấu phân cách hàng nghìn hay dấu thập phân (ví dụ TC05 "50.000.000", TC08 "50.000", TC09 "1.5").
// Known limitation:
// - Hiện dùng .replaceAll(",", "") nên chưa kiểm tra vị trí nhóm 3 chữ số của dấu phẩy (sẽ xử lý ở giai đoạn học regex sau).

const initialBalanceRaw: string = "125,500,000 ₫";
const cleanedInitialBalance: string = initialBalanceRaw.replaceAll(",", "").replaceAll("₫", "").trim();
const initialBalance: number = Number(cleanedInitialBalance);

// Cấu hình tỷ lệ phí và thuế đồng nhất (PERCENT / 100)
const MIN_TRANSFER_FEE: number = 10_000;

const FEE_RATE_PERCENT: number = 0.05;
const FEE_RATE_DECIMAL: number = FEE_RATE_PERCENT / 100;

const VAT_RATE_PERCENT: number = 10;
const VAT_RATE_DECIMAL: number = VAT_RATE_PERCENT / 100;

// Cấu hình thông báo chuẩn theo Spec (tham chiếu chung cho toàn bộ TC)
const MSG_EMPTY_AMOUNT: string = "Số tiền không được để trống.";
const MSG_INVALID_NUMBER: string = "Số tiền không hợp lệ.";
const MSG_NON_POSITIVE_AMOUNT: string = "Số tiền phải lớn hơn 0.";
const MSG_VALID_AMOUNT: string = "Hợp lệ";

// ==========================================
// TC01: Chuyển "50,000,000 ₫" (Giao dịch hợp lệ chuẩn)
// ==========================================
const transferAmountRaw: string = "50,000,000 ₫";
const cleanedTransferAmount: string = transferAmountRaw.replaceAll(",", "").replaceAll("₫", "").trim();
const transferAmount: number = Number(cleanedTransferAmount);

// Kiểm tra dữ liệu đầu vào TC01
const isEmpty: boolean = cleanedTransferAmount.length === 0;
const isNumber: boolean = !isEmpty && !cleanedTransferAmount.includes(".") && Number.isInteger(transferAmount);
const isPositive: boolean = isNumber && transferAmount > 0;
const isValidTransaction: boolean = !isEmpty && isNumber && isPositive;

// Tính toán phí, VAT và tổng trừ TC01
// Làm tròn phí theo % trước khi so với MIN_TRANSFER_FEE để tránh so sánh số thập phân lẻ trước khi làm tròn đến đồng
const feeByRate: number = Math.round(transferAmount * FEE_RATE_DECIMAL);
const fee: number = Math.max(feeByRate, MIN_TRANSFER_FEE); // Đảm bảo phí không thấp hơn mức sàn tối thiểu cấu hình
const vat: number = Math.round(fee * VAT_RATE_DECIMAL);
const totalDebitAmount: number = transferAmount + fee + vat;
const newBalance: number = isValidTransaction
  ? initialBalance - totalDebitAmount
  : initialBalance;

// Giá trị thực tế vs Expected TC01
const actualFee: number = fee;
const EXPECTED_FEE: number = 25_000;

const actualVat: number = vat;
const EXPECTED_VAT: number = 2_500;

const actualTotalDebit: number = totalDebitAmount;
const EXPECTED_TOTAL_DEBIT: number = 50_027_500;

const actualBalanceAfter: number = newBalance;
const EXPECTED_BALANCE_AFTER: number = 75_472_500;

const EXPECTED_MESSAGE_TC01: string = MSG_VALID_AMOUNT;
const validationMessage_TC01: string = isEmpty
  ? MSG_EMPTY_AMOUNT
  : !isNumber
    ? MSG_INVALID_NUMBER
    : !isPositive
      ? MSG_NON_POSITIVE_AMOUNT
      : MSG_VALID_AMOUNT;

// Đối chiếu từng hạng mục TC01
const feeResult: string = actualFee === EXPECTED_FEE ? "PASSED" : "FAILED";
const vatResult: string = actualVat === EXPECTED_VAT ? "PASSED" : "FAILED";
const totalDebitResult: string = actualTotalDebit === EXPECTED_TOTAL_DEBIT ? "PASSED" : "FAILED";
const balanceAfterResult: string = actualBalanceAfter === EXPECTED_BALANCE_AFTER ? "PASSED" : "FAILED";
const messageResult_TC01: string = validationMessage_TC01 === EXPECTED_MESSAGE_TC01 ? "PASSED" : "FAILED";

console.log("\n=== BIÊN LAI & ĐỐI CHIẾU (TC01) ===");
console.log(`- Số dư đầu: ${initialBalance.toLocaleString("vi-VN")} ₫ | Số tiền chuyển: ${transferAmount.toLocaleString("vi-VN")} ₫`);
console.log(`[Message]    Expected: "${EXPECTED_MESSAGE_TC01}" | Actual: "${validationMessage_TC01}" → ${messageResult_TC01}`);
console.log(`[Phí]        Expected: ${EXPECTED_FEE.toLocaleString("vi-VN")} ₫ | Actual: ${actualFee.toLocaleString("vi-VN")} ₫ → ${feeResult}`);
console.log(`[VAT]        Expected: ${EXPECTED_VAT.toLocaleString("vi-VN")} ₫ | Actual: ${actualVat.toLocaleString("vi-VN")} ₫ → ${vatResult}`);
console.log(`[Tổng trừ]   Expected: ${EXPECTED_TOTAL_DEBIT.toLocaleString("vi-VN")} ₫ | Actual: ${actualTotalDebit.toLocaleString("vi-VN")} ₫ → ${totalDebitResult}`);
console.log(`[Số dư sau]  Expected: ${EXPECTED_BALANCE_AFTER.toLocaleString("vi-VN")} ₫ | Actual: ${actualBalanceAfter.toLocaleString("vi-VN")} ₫ → ${balanceAfterResult}`);

// ==========================================
// TC02: Chuyển "" (Chuỗi rỗng)
// ==========================================
const transferAmountRaw_TC02: string = "";
const cleanedTransferAmount_TC02: string = transferAmountRaw_TC02.replaceAll(",", "").replaceAll("₫", "").trim();
const transferAmount_TC02: number = Number(cleanedTransferAmount_TC02);

// Kiểm tra dữ liệu đầu vào TC02
const isEmpty_TC02: boolean = cleanedTransferAmount_TC02.length === 0;
const isNumber_TC02: boolean = !isEmpty_TC02 && !cleanedTransferAmount_TC02.includes(".") && Number.isInteger(transferAmount_TC02);
const isPositive_TC02: boolean = isNumber_TC02 && transferAmount_TC02 > 0;
const isValidTransaction_TC02: boolean = !isEmpty_TC02 && isNumber_TC02 && isPositive_TC02;

// Tính toán TC02
const feeByRate_TC02: number = Math.round(transferAmount_TC02 * FEE_RATE_DECIMAL);
const fee_TC02: number = Math.max(feeByRate_TC02, MIN_TRANSFER_FEE);
const vat_TC02: number = Math.round(fee_TC02 * VAT_RATE_DECIMAL);
const totalDebitAmount_TC02: number = transferAmount_TC02 + fee_TC02 + vat_TC02;
const newBalance_TC02: number = isValidTransaction_TC02
  ? initialBalance - totalDebitAmount_TC02
  : initialBalance;

// Đối chiếu Expected vs Actual cho TC02
const EXPECTED_IS_EMPTY_TC02: boolean = true;
const EXPECTED_IS_NUMBER_TC02: boolean = false;
const EXPECTED_IS_POSITIVE_TC02: boolean = false;
const EXPECTED_BALANCE_AFTER_TC02: number = initialBalance;

const emptyResult_TC02: string = isEmpty_TC02 === EXPECTED_IS_EMPTY_TC02 ? "PASSED" : "FAILED";
const numberResult_TC02: string = isNumber_TC02 === EXPECTED_IS_NUMBER_TC02 ? "PASSED" : "FAILED";
const positiveResult_TC02: string = isPositive_TC02 === EXPECTED_IS_POSITIVE_TC02 ? "PASSED" : "FAILED";
const balanceAfterResult_TC02: string = newBalance_TC02 === EXPECTED_BALANCE_AFTER_TC02 ? "PASSED" : "FAILED";

// Message validation cho TC02
const EXPECTED_MESSAGE_TC02: string = MSG_EMPTY_AMOUNT;
const validationMessage_TC02: string = isEmpty_TC02
  ? MSG_EMPTY_AMOUNT
  : !isNumber_TC02
    ? MSG_INVALID_NUMBER
    : !isPositive_TC02
      ? MSG_NON_POSITIVE_AMOUNT
      : MSG_VALID_AMOUNT;
const messageResult_TC02: string = validationMessage_TC02 === EXPECTED_MESSAGE_TC02 ? "PASSED" : "FAILED";

console.log(`
=== TC02 ("${transferAmountRaw_TC02}") ===
- [isEmpty]    Expected: ${EXPECTED_IS_EMPTY_TC02} | Actual: ${isEmpty_TC02} → ${emptyResult_TC02}
- [isNumber]   Expected: ${EXPECTED_IS_NUMBER_TC02} | Actual: ${isNumber_TC02} → ${numberResult_TC02}
- [isPositive] Expected: ${EXPECTED_IS_POSITIVE_TC02} | Actual: ${isPositive_TC02} → ${positiveResult_TC02}
- [Message]    Expected: "${EXPECTED_MESSAGE_TC02}" | Actual: "${validationMessage_TC02}" → ${messageResult_TC02}
- [Số dư sau]  Expected: ${EXPECTED_BALANCE_AFTER_TC02.toLocaleString("vi-VN")} ₫ | Actual: ${newBalance_TC02.toLocaleString("vi-VN")} ₫ → ${balanceAfterResult_TC02}
`);

// ==========================================
// TC03: Chuyển "abc" (Không phải số)
// ==========================================
const transferAmountRaw_TC03: string = "abc";
const cleanedTransferAmount_TC03: string = transferAmountRaw_TC03.replaceAll(",", "").replaceAll("₫", "").trim();
const transferAmount_TC03: number = Number(cleanedTransferAmount_TC03);

// Kiểm tra dữ liệu đầu vào TC03
const isEmpty_TC03: boolean = cleanedTransferAmount_TC03.length === 0;
const isNumber_TC03: boolean = !isEmpty_TC03 && !cleanedTransferAmount_TC03.includes(".") && Number.isInteger(transferAmount_TC03);
const isPositive_TC03: boolean = isNumber_TC03 && transferAmount_TC03 > 0;
const isValidTransaction_TC03: boolean = !isEmpty_TC03 && isNumber_TC03 && isPositive_TC03;

// Tính toán TC03
const feeByRate_TC03: number = Math.round(transferAmount_TC03 * FEE_RATE_DECIMAL);
const fee_TC03: number = Math.max(feeByRate_TC03, MIN_TRANSFER_FEE);
const vat_TC03: number = Math.round(fee_TC03 * VAT_RATE_DECIMAL);
const totalDebitAmount_TC03: number = transferAmount_TC03 + fee_TC03 + vat_TC03;
const newBalance_TC03: number = isValidTransaction_TC03
  ? initialBalance - totalDebitAmount_TC03
  : initialBalance;

// Đối chiếu Expected vs Actual cho TC03
const EXPECTED_IS_EMPTY_TC03: boolean = false;
const EXPECTED_IS_NUMBER_TC03: boolean = false;
const EXPECTED_IS_POSITIVE_TC03: boolean = false;
const EXPECTED_BALANCE_AFTER_TC03: number = initialBalance;

const emptyResult_TC03: string = isEmpty_TC03 === EXPECTED_IS_EMPTY_TC03 ? "PASSED" : "FAILED";
const numberResult_TC03: string = isNumber_TC03 === EXPECTED_IS_NUMBER_TC03 ? "PASSED" : "FAILED";
const positiveResult_TC03: string = isPositive_TC03 === EXPECTED_IS_POSITIVE_TC03 ? "PASSED" : "FAILED";
const balanceAfterResult_TC03: string = newBalance_TC03 === EXPECTED_BALANCE_AFTER_TC03 ? "PASSED" : "FAILED";

// Message validation cho TC03
const EXPECTED_MESSAGE_TC03: string = MSG_INVALID_NUMBER;
const validationMessage_TC03: string = isEmpty_TC03
  ? MSG_EMPTY_AMOUNT
  : !isNumber_TC03
    ? MSG_INVALID_NUMBER
    : !isPositive_TC03
      ? MSG_NON_POSITIVE_AMOUNT
      : MSG_VALID_AMOUNT;
const messageResult_TC03: string = validationMessage_TC03 === EXPECTED_MESSAGE_TC03 ? "PASSED" : "FAILED";

console.log(`
=== TC03 ("${transferAmountRaw_TC03}") ===
- [isEmpty]    Expected: ${EXPECTED_IS_EMPTY_TC03} | Actual: ${isEmpty_TC03} → ${emptyResult_TC03}
- [isNumber]   Expected: ${EXPECTED_IS_NUMBER_TC03} | Actual: ${isNumber_TC03} → ${numberResult_TC03}
- [isPositive] Expected: ${EXPECTED_IS_POSITIVE_TC03} | Actual: ${isPositive_TC03} → ${positiveResult_TC03}
- [Message]    Expected: "${EXPECTED_MESSAGE_TC03}" | Actual: "${validationMessage_TC03}" → ${messageResult_TC03}
- [Số dư sau]  Expected: ${EXPECTED_BALANCE_AFTER_TC03.toLocaleString("vi-VN")} ₫ | Actual: ${newBalance_TC03.toLocaleString("vi-VN")} ₫ → ${balanceAfterResult_TC03}
`);

// ==========================================
// TC04: Chuyển "-100,000" (Số âm - Không cho phép giao dịch)
// ==========================================
const transferAmountRaw_TC04: string = "-100,000";
const cleanedTransferAmount_TC04: string = transferAmountRaw_TC04.replaceAll(",", "").replaceAll("₫", "").trim();
const transferAmount_TC04: number = Number(cleanedTransferAmount_TC04);

// Kiểm tra dữ liệu đầu vào TC04
const isEmpty_TC04: boolean = cleanedTransferAmount_TC04.length === 0;
const isNumber_TC04: boolean = !isEmpty_TC04 && !cleanedTransferAmount_TC04.includes(".") && Number.isInteger(transferAmount_TC04);
const isPositive_TC04: boolean = isNumber_TC04 && transferAmount_TC04 > 0;
const isValidTransaction_TC04: boolean = !isEmpty_TC04 && isNumber_TC04 && isPositive_TC04;

// Tính toán TC04
const feeByRate_TC04: number = Math.round(transferAmount_TC04 * FEE_RATE_DECIMAL);
const fee_TC04: number = Math.max(feeByRate_TC04, MIN_TRANSFER_FEE);
const vat_TC04: number = Math.round(fee_TC04 * VAT_RATE_DECIMAL);
const totalDebitAmount_TC04: number = transferAmount_TC04 + fee_TC04 + vat_TC04;
const newBalance_TC04: number = isValidTransaction_TC04
  ? initialBalance - totalDebitAmount_TC04
  : initialBalance;

// Đối chiếu Expected vs Actual cho TC04
const EXPECTED_IS_EMPTY_TC04: boolean = false;
const EXPECTED_IS_NUMBER_TC04: boolean = true;
const EXPECTED_IS_POSITIVE_TC04: boolean = false;
const EXPECTED_BALANCE_AFTER_TC04: number = initialBalance;

const emptyResult_TC04: string = isEmpty_TC04 === EXPECTED_IS_EMPTY_TC04 ? "PASSED" : "FAILED";
const numberResult_TC04: string = isNumber_TC04 === EXPECTED_IS_NUMBER_TC04 ? "PASSED" : "FAILED";
const positiveResult_TC04: string = isPositive_TC04 === EXPECTED_IS_POSITIVE_TC04 ? "PASSED" : "FAILED";
const balanceAfterResult_TC04: string = newBalance_TC04 === EXPECTED_BALANCE_AFTER_TC04 ? "PASSED" : "FAILED";

// Message validation cho TC04
const EXPECTED_MESSAGE_TC04: string = MSG_NON_POSITIVE_AMOUNT;
const validationMessage_TC04: string = isEmpty_TC04
  ? MSG_EMPTY_AMOUNT
  : !isNumber_TC04
    ? MSG_INVALID_NUMBER
    : !isPositive_TC04
      ? MSG_NON_POSITIVE_AMOUNT
      : MSG_VALID_AMOUNT;
const messageResult_TC04: string = validationMessage_TC04 === EXPECTED_MESSAGE_TC04 ? "PASSED" : "FAILED";

console.log(`
=== TC04 ("${transferAmountRaw_TC04}") ===
- [isEmpty]    Expected: ${EXPECTED_IS_EMPTY_TC04} | Actual: ${isEmpty_TC04} → ${emptyResult_TC04}
- [isNumber]   Expected: ${EXPECTED_IS_NUMBER_TC04} | Actual: ${isNumber_TC04} → ${numberResult_TC04}
- [isPositive] Expected: ${EXPECTED_IS_POSITIVE_TC04} | Actual: ${isPositive_TC04} → ${positiveResult_TC04}
- [Message]    Expected: "${EXPECTED_MESSAGE_TC04}" | Actual: "${validationMessage_TC04}" → ${messageResult_TC04}
- [Số dư sau]  Expected: ${EXPECTED_BALANCE_AFTER_TC04.toLocaleString("vi-VN")} ₫ | Actual: ${newBalance_TC04.toLocaleString("vi-VN")} ₫ → ${balanceAfterResult_TC04}
`);

// ==========================================
// TC05: Chuyển "50.000.000" (Dấu chấm không được hỗ trợ theo Spec)
// ==========================================
const transferAmountRaw_TC05: string = "50.000.000";
const cleanedTransferAmount_TC05: string = transferAmountRaw_TC05.replaceAll(",", "").replaceAll("₫", "").trim();
const transferAmount_TC05: number = Number(cleanedTransferAmount_TC05);

// Kiểm tra dữ liệu đầu vào TC05
const isEmpty_TC05: boolean = cleanedTransferAmount_TC05.length === 0;
const isNumber_TC05: boolean = !isEmpty_TC05 && !cleanedTransferAmount_TC05.includes(".") && Number.isInteger(transferAmount_TC05);
const isPositive_TC05: boolean = isNumber_TC05 && transferAmount_TC05 > 0;
const isValidTransaction_TC05: boolean = !isEmpty_TC05 && isNumber_TC05 && isPositive_TC05;

// Tính toán TC05
const feeByRate_TC05: number = Math.round(transferAmount_TC05 * FEE_RATE_DECIMAL);
const fee_TC05: number = Math.max(feeByRate_TC05, MIN_TRANSFER_FEE);
const vat_TC05: number = Math.round(fee_TC05 * VAT_RATE_DECIMAL);
const totalDebitAmount_TC05: number = transferAmount_TC05 + fee_TC05 + vat_TC05;
const newBalance_TC05: number = isValidTransaction_TC05
  ? initialBalance - totalDebitAmount_TC05
  : initialBalance;

// Đối chiếu Expected vs Actual cho TC05
const EXPECTED_IS_EMPTY_TC05: boolean = false;
const EXPECTED_IS_NUMBER_TC05: boolean = false;
const EXPECTED_IS_POSITIVE_TC05: boolean = false;
const EXPECTED_BALANCE_AFTER_TC05: number = initialBalance;

const emptyResult_TC05: string = isEmpty_TC05 === EXPECTED_IS_EMPTY_TC05 ? "PASSED" : "FAILED";
const numberResult_TC05: string = isNumber_TC05 === EXPECTED_IS_NUMBER_TC05 ? "PASSED" : "FAILED";
const positiveResult_TC05: string = isPositive_TC05 === EXPECTED_IS_POSITIVE_TC05 ? "PASSED" : "FAILED";
const balanceAfterResult_TC05: string = newBalance_TC05 === EXPECTED_BALANCE_AFTER_TC05 ? "PASSED" : "FAILED";

// Message validation cho TC05
const EXPECTED_MESSAGE_TC05: string = MSG_INVALID_NUMBER;
const validationMessage_TC05: string = isEmpty_TC05
  ? MSG_EMPTY_AMOUNT
  : !isNumber_TC05
    ? MSG_INVALID_NUMBER
    : !isPositive_TC05
      ? MSG_NON_POSITIVE_AMOUNT
      : MSG_VALID_AMOUNT;
const messageResult_TC05: string = validationMessage_TC05 === EXPECTED_MESSAGE_TC05 ? "PASSED" : "FAILED";

console.log(`
=== TC05 ("${transferAmountRaw_TC05}") ===
- [isEmpty]    Expected: ${EXPECTED_IS_EMPTY_TC05} | Actual: ${isEmpty_TC05} → ${emptyResult_TC05}
- [isNumber]   Expected: ${EXPECTED_IS_NUMBER_TC05} | Actual: ${isNumber_TC05} → ${numberResult_TC05}
- [isPositive] Expected: ${EXPECTED_IS_POSITIVE_TC05} | Actual: ${isPositive_TC05} → ${positiveResult_TC05}
- [Message]    Expected: "${EXPECTED_MESSAGE_TC05}" | Actual: "${validationMessage_TC05}" → ${messageResult_TC05}
- [Số dư sau]  Expected: ${EXPECTED_BALANCE_AFTER_TC05.toLocaleString("vi-VN")} ₫ | Actual: ${newBalance_TC05.toLocaleString("vi-VN")} ₫ → ${balanceAfterResult_TC05}
`);

// ==========================================
// TC06: Chuyển "  2000000 " (Có khoảng trắng, phí chạm sàn 10.000 ₫)
// ==========================================
const transferAmountRaw_TC06: string = "  2000000 ";
const cleanedTransferAmount_TC06: string = transferAmountRaw_TC06.replaceAll(",", "").replaceAll("₫", "").trim();
const transferAmount_TC06: number = Number(cleanedTransferAmount_TC06);

// Kiểm tra dữ liệu đầu vào TC06
const isEmpty_TC06: boolean = cleanedTransferAmount_TC06.length === 0;
const isNumber_TC06: boolean = !isEmpty_TC06 && !cleanedTransferAmount_TC06.includes(".") && Number.isInteger(transferAmount_TC06);
const isPositive_TC06: boolean = isNumber_TC06 && transferAmount_TC06 > 0;
const isValidTransaction_TC06: boolean = !isEmpty_TC06 && isNumber_TC06 && isPositive_TC06;

// Tính toán TC06
const feeByRate_TC06: number = Math.round(transferAmount_TC06 * FEE_RATE_DECIMAL);
const fee_TC06: number = Math.max(feeByRate_TC06, MIN_TRANSFER_FEE);
const vat_TC06: number = Math.round(fee_TC06 * VAT_RATE_DECIMAL);
const totalDebitAmount_TC06: number = transferAmount_TC06 + fee_TC06 + vat_TC06;
const newBalance_TC06: number = isValidTransaction_TC06
  ? initialBalance - totalDebitAmount_TC06
  : initialBalance;

// Đối chiếu Expected vs Actual cho TC06
const EXPECTED_IS_EMPTY_TC06: boolean = false;
const EXPECTED_IS_NUMBER_TC06: boolean = true;
const EXPECTED_IS_POSITIVE_TC06: boolean = true;
const EXPECTED_BALANCE_AFTER_TC06: number = initialBalance - (2_000_000 + 10_000 + 1_000);

const emptyResult_TC06: string = isEmpty_TC06 === EXPECTED_IS_EMPTY_TC06 ? "PASSED" : "FAILED";
const numberResult_TC06: string = isNumber_TC06 === EXPECTED_IS_NUMBER_TC06 ? "PASSED" : "FAILED";
const positiveResult_TC06: string = isPositive_TC06 === EXPECTED_IS_POSITIVE_TC06 ? "PASSED" : "FAILED";
const balanceAfterResult_TC06: string = newBalance_TC06 === EXPECTED_BALANCE_AFTER_TC06 ? "PASSED" : "FAILED";

// Message validation cho TC06
const EXPECTED_MESSAGE_TC06: string = MSG_VALID_AMOUNT;
const validationMessage_TC06: string = isEmpty_TC06
  ? MSG_EMPTY_AMOUNT
  : !isNumber_TC06
    ? MSG_INVALID_NUMBER
    : !isPositive_TC06
      ? MSG_NON_POSITIVE_AMOUNT
      : MSG_VALID_AMOUNT;
const messageResult_TC06: string = validationMessage_TC06 === EXPECTED_MESSAGE_TC06 ? "PASSED" : "FAILED";

console.log(`
=== TC06 ("${transferAmountRaw_TC06}") ===
- [isEmpty]    Expected: ${EXPECTED_IS_EMPTY_TC06} | Actual: ${isEmpty_TC06} → ${emptyResult_TC06}
- [isNumber]   Expected: ${EXPECTED_IS_NUMBER_TC06} | Actual: ${isNumber_TC06} → ${numberResult_TC06}
- [isPositive] Expected: ${EXPECTED_IS_POSITIVE_TC06} | Actual: ${isPositive_TC06} → ${positiveResult_TC06}
- [Message]    Expected: "${EXPECTED_MESSAGE_TC06}" | Actual: "${validationMessage_TC06}" → ${messageResult_TC06}
- [Số dư sau]  Expected: ${EXPECTED_BALANCE_AFTER_TC06.toLocaleString("vi-VN")} ₫ | Actual: ${newBalance_TC06.toLocaleString("vi-VN")} ₫ → ${balanceAfterResult_TC06}
`);

// ==========================================
// TC07: Chuyển " " (Chỉ có khoảng trắng)
// ==========================================
const transferAmountRaw_TC07: string = " ";
const cleanedTransferAmount_TC07: string = transferAmountRaw_TC07.replaceAll(",", "").replaceAll("₫", "").trim();
const transferAmount_TC07: number = Number(cleanedTransferAmount_TC07);

// Kiểm tra dữ liệu đầu vào TC07
const isEmpty_TC07: boolean = cleanedTransferAmount_TC07.length === 0;
const isNumber_TC07: boolean = !isEmpty_TC07 && !cleanedTransferAmount_TC07.includes(".") && Number.isInteger(transferAmount_TC07);
const isPositive_TC07: boolean = isNumber_TC07 && transferAmount_TC07 > 0;
const isValidTransaction_TC07: boolean = !isEmpty_TC07 && isNumber_TC07 && isPositive_TC07;

// Tính toán TC07
const feeByRate_TC07: number = Math.round(transferAmount_TC07 * FEE_RATE_DECIMAL);
const fee_TC07: number = Math.max(feeByRate_TC07, MIN_TRANSFER_FEE);
const vat_TC07: number = Math.round(fee_TC07 * VAT_RATE_DECIMAL);
const totalDebitAmount_TC07: number = transferAmount_TC07 + fee_TC07 + vat_TC07;
const newBalance_TC07: number = isValidTransaction_TC07
  ? initialBalance - totalDebitAmount_TC07
  : initialBalance;

// Đối chiếu Expected vs Actual cho TC07
const EXPECTED_IS_EMPTY_TC07: boolean = true;
const EXPECTED_IS_NUMBER_TC07: boolean = false;
const EXPECTED_IS_POSITIVE_TC07: boolean = false;
const EXPECTED_BALANCE_AFTER_TC07: number = initialBalance;

const emptyResult_TC07: string = isEmpty_TC07 === EXPECTED_IS_EMPTY_TC07 ? "PASSED" : "FAILED";
const numberResult_TC07: string = isNumber_TC07 === EXPECTED_IS_NUMBER_TC07 ? "PASSED" : "FAILED";
const positiveResult_TC07: string = isPositive_TC07 === EXPECTED_IS_POSITIVE_TC07 ? "PASSED" : "FAILED";
const balanceAfterResult_TC07: string = newBalance_TC07 === EXPECTED_BALANCE_AFTER_TC07 ? "PASSED" : "FAILED";

// Message validation cho TC07
const EXPECTED_MESSAGE_TC07: string = MSG_EMPTY_AMOUNT;
const validationMessage_TC07: string = isEmpty_TC07
  ? MSG_EMPTY_AMOUNT
  : !isNumber_TC07
    ? MSG_INVALID_NUMBER
    : !isPositive_TC07
      ? MSG_NON_POSITIVE_AMOUNT
      : MSG_VALID_AMOUNT;
const messageResult_TC07: string = validationMessage_TC07 === EXPECTED_MESSAGE_TC07 ? "PASSED" : "FAILED";

console.log(`
=== TC07 ("${transferAmountRaw_TC07}") ===
- [isEmpty]    Expected: ${EXPECTED_IS_EMPTY_TC07} | Actual: ${isEmpty_TC07} → ${emptyResult_TC07}
- [isNumber]   Expected: ${EXPECTED_IS_NUMBER_TC07} | Actual: ${isNumber_TC07} → ${numberResult_TC07}
- [isPositive] Expected: ${EXPECTED_IS_POSITIVE_TC07} | Actual: ${isPositive_TC07} → ${positiveResult_TC07}
- [Message]    Expected: "${EXPECTED_MESSAGE_TC07}" | Actual: "${validationMessage_TC07}" → ${messageResult_TC07}
- [Số dư sau]  Expected: ${EXPECTED_BALANCE_AFTER_TC07.toLocaleString("vi-VN")} ₫ | Actual: ${newBalance_TC07.toLocaleString("vi-VN")} ₫ → ${balanceAfterResult_TC07}
`);

// ==========================================
// TC08: Chuyển "50.000" (Dấu chấm không được hỗ trợ theo Spec)
// ==========================================
const transferAmountRaw_TC08: string = "50.000";
const cleanedTransferAmount_TC08: string = transferAmountRaw_TC08.replaceAll(",", "").replaceAll("₫", "").trim();
const transferAmount_TC08: number = Number(cleanedTransferAmount_TC08);

// Kiểm tra dữ liệu đầu vào TC08
const isEmpty_TC08: boolean = cleanedTransferAmount_TC08.length === 0;
const isNumber_TC08: boolean = !isEmpty_TC08 && !cleanedTransferAmount_TC08.includes(".") && Number.isInteger(transferAmount_TC08);
const isPositive_TC08: boolean = isNumber_TC08 && transferAmount_TC08 > 0;
const isValidTransaction_TC08: boolean = !isEmpty_TC08 && isNumber_TC08 && isPositive_TC08;

// Tính toán TC08
const feeByRate_TC08: number = Math.round(transferAmount_TC08 * FEE_RATE_DECIMAL);
const fee_TC08: number = Math.max(feeByRate_TC08, MIN_TRANSFER_FEE);
const vat_TC08: number = Math.round(fee_TC08 * VAT_RATE_DECIMAL);
const totalDebitAmount_TC08: number = transferAmount_TC08 + fee_TC08 + vat_TC08;
const newBalance_TC08: number = isValidTransaction_TC08
  ? initialBalance - totalDebitAmount_TC08
  : initialBalance;

// Đối chiếu Expected vs Actual cho TC08
const EXPECTED_IS_EMPTY_TC08: boolean = false;
const EXPECTED_IS_NUMBER_TC08: boolean = false;
const EXPECTED_IS_POSITIVE_TC08: boolean = false;
const EXPECTED_BALANCE_AFTER_TC08: number = initialBalance;

const emptyResult_TC08: string = isEmpty_TC08 === EXPECTED_IS_EMPTY_TC08 ? "PASSED" : "FAILED";
const numberResult_TC08: string = isNumber_TC08 === EXPECTED_IS_NUMBER_TC08 ? "PASSED" : "FAILED";
const positiveResult_TC08: string = isPositive_TC08 === EXPECTED_IS_POSITIVE_TC08 ? "PASSED" : "FAILED";
const balanceAfterResult_TC08: string = newBalance_TC08 === EXPECTED_BALANCE_AFTER_TC08 ? "PASSED" : "FAILED";

// Message validation cho TC08
const EXPECTED_MESSAGE_TC08: string = MSG_INVALID_NUMBER;
const validationMessage_TC08: string = isEmpty_TC08
  ? MSG_EMPTY_AMOUNT
  : !isNumber_TC08
    ? MSG_INVALID_NUMBER
    : !isPositive_TC08
      ? MSG_NON_POSITIVE_AMOUNT
      : MSG_VALID_AMOUNT;
const messageResult_TC08: string = validationMessage_TC08 === EXPECTED_MESSAGE_TC08 ? "PASSED" : "FAILED";

console.log(`
=== TC08 ("${transferAmountRaw_TC08}") ===
- [isEmpty]    Expected: ${EXPECTED_IS_EMPTY_TC08} | Actual: ${isEmpty_TC08} → ${emptyResult_TC08}
- [isNumber]   Expected: ${EXPECTED_IS_NUMBER_TC08} | Actual: ${isNumber_TC08} → ${numberResult_TC08}
- [isPositive] Expected: ${EXPECTED_IS_POSITIVE_TC08} | Actual: ${isPositive_TC08} → ${positiveResult_TC08}
- [Message]    Expected: "${EXPECTED_MESSAGE_TC08}" | Actual: "${validationMessage_TC08}" → ${messageResult_TC08}
- [Số dư sau]  Expected: ${EXPECTED_BALANCE_AFTER_TC08.toLocaleString("vi-VN")} ₫ | Actual: ${newBalance_TC08.toLocaleString("vi-VN")} ₫ → ${balanceAfterResult_TC08}
`);

// ==========================================
// TC09: Chuyển "1.5" (Số thập phân không được hỗ trợ theo Spec)
// ==========================================
const transferAmountRaw_TC09: string = "1.5";
const cleanedTransferAmount_TC09: string = transferAmountRaw_TC09.replaceAll(",", "").replaceAll("₫", "").trim();
const transferAmount_TC09: number = Number(cleanedTransferAmount_TC09);

// Kiểm tra dữ liệu đầu vào TC09
const isEmpty_TC09: boolean = cleanedTransferAmount_TC09.length === 0;
const isNumber_TC09: boolean = !isEmpty_TC09 && !cleanedTransferAmount_TC09.includes(".") && Number.isInteger(transferAmount_TC09);
const isPositive_TC09: boolean = isNumber_TC09 && transferAmount_TC09 > 0;
const isValidTransaction_TC09: boolean = !isEmpty_TC09 && isNumber_TC09 && isPositive_TC09;

// Tính toán TC09
const feeByRate_TC09: number = Math.round(transferAmount_TC09 * FEE_RATE_DECIMAL);
const fee_TC09: number = Math.max(feeByRate_TC09, MIN_TRANSFER_FEE);
const vat_TC09: number = Math.round(fee_TC09 * VAT_RATE_DECIMAL);
const totalDebitAmount_TC09: number = transferAmount_TC09 + fee_TC09 + vat_TC09;
const newBalance_TC09: number = isValidTransaction_TC09
  ? initialBalance - totalDebitAmount_TC09
  : initialBalance;

// Đối chiếu Expected vs Actual cho TC09
const EXPECTED_IS_EMPTY_TC09: boolean = false;
const EXPECTED_IS_NUMBER_TC09: boolean = false;
const EXPECTED_IS_POSITIVE_TC09: boolean = false;
const EXPECTED_BALANCE_AFTER_TC09: number = initialBalance;

const emptyResult_TC09: string = isEmpty_TC09 === EXPECTED_IS_EMPTY_TC09 ? "PASSED" : "FAILED";
const numberResult_TC09: string = isNumber_TC09 === EXPECTED_IS_NUMBER_TC09 ? "PASSED" : "FAILED";
const positiveResult_TC09: string = isPositive_TC09 === EXPECTED_IS_POSITIVE_TC09 ? "PASSED" : "FAILED";
const balanceAfterResult_TC09: string = newBalance_TC09 === EXPECTED_BALANCE_AFTER_TC09 ? "PASSED" : "FAILED";

// Message validation cho TC09
const EXPECTED_MESSAGE_TC09: string = MSG_INVALID_NUMBER;
const validationMessage_TC09: string = isEmpty_TC09
  ? MSG_EMPTY_AMOUNT
  : !isNumber_TC09
    ? MSG_INVALID_NUMBER
    : !isPositive_TC09
      ? MSG_NON_POSITIVE_AMOUNT
      : MSG_VALID_AMOUNT;
const messageResult_TC09: string = validationMessage_TC09 === EXPECTED_MESSAGE_TC09 ? "PASSED" : "FAILED";

console.log(`
=== TC09 ("${transferAmountRaw_TC09}") ===
- [isEmpty]    Expected: ${EXPECTED_IS_EMPTY_TC09} | Actual: ${isEmpty_TC09} → ${emptyResult_TC09}
- [isNumber]   Expected: ${EXPECTED_IS_NUMBER_TC09} | Actual: ${isNumber_TC09} → ${numberResult_TC09}
- [isPositive] Expected: ${EXPECTED_IS_POSITIVE_TC09} | Actual: ${isPositive_TC09} → ${positiveResult_TC09}
- [Message]    Expected: "${EXPECTED_MESSAGE_TC09}" | Actual: "${validationMessage_TC09}" → ${messageResult_TC09}
- [Số dư sau]  Expected: ${EXPECTED_BALANCE_AFTER_TC09.toLocaleString("vi-VN")} ₫ | Actual: ${newBalance_TC09.toLocaleString("vi-VN")} ₫ → ${balanceAfterResult_TC09}
`);