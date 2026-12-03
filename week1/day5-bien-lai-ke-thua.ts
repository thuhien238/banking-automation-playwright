// ==========================================
// CẤU HÌNH NGHIỆP VỤ & DỮ LIỆU DÙNG CHUNG
// ==========================================
const initialBalanceFromUI: string = "75.480.000 ₫";
const cleanedInitialBalance: string = initialBalanceFromUI.replaceAll(".", "").replace("₫", "").trim();
const initialBalance: number = Number(cleanedInitialBalance);

const MIN_TRANSFER_FEE: number = 10_000;

const FEE_RATE_PERCENT: number = 0.05;                   // 0.05%
const FEE_RATE_DECIMAL: number = FEE_RATE_PERCENT / 100; // 0.0005

const VAT_RATE_PERCENT: number = 10;                     // 10%
const VAT_RATE_DECIMAL: number = VAT_RATE_PERCENT / 100; // 0.1


// ==========================================
// CHUYỂN TIỀN LẦN 1 (DATA SET 1)
// ==========================================
const transferAmountFromUI_DS1: string = "50.000.000 ₫";
const cleanedTransferAmount_DS1: string = transferAmountFromUI_DS1.replaceAll(".", "").replace("₫", "").trim();
const transferAmount_DS1: number = Number(cleanedTransferAmount_DS1);

// Tính toán DS1
const feeByRate_DS1: number = Math.round(transferAmount_DS1 * FEE_RATE_DECIMAL);
const fee_DS1: number = Math.max(feeByRate_DS1, MIN_TRANSFER_FEE);
const vat_DS1: number = Math.round(fee_DS1 * VAT_RATE_DECIMAL);
const totalDebitAmount_DS1: number = transferAmount_DS1 + fee_DS1 + vat_DS1;

// Số dư còn lại sau DS1 (sẽ làm số dư ban đầu cho DS2)
const remainingBalance_DS1: number = initialBalance - totalDebitAmount_DS1;

// --- TEST REPORT DS1 ---
console.log(`=== BIÊN LAI CHUYỂN TIỀN - DATA SET 1 ===`);

const expectedTransferAmount_DS1: number = 50_000_000;
console.log(`[TC_DS1_01] Kiểm tra số tiền muốn chuyển:
- Expected: ${expectedTransferAmount_DS1.toLocaleString("vi-VN")} ₫
- Actual:   ${transferAmount_DS1.toLocaleString("vi-VN")} ₫
- Status:   ${expectedTransferAmount_DS1 === transferAmount_DS1 ? "✅ PASSED" : "❌ FAILED"}
`);  

const expectedFee_DS1: number = 25_000;
console.log(`[TC_DS1_02] Kiểm tra phí:
- Expected: ${expectedFee_DS1.toLocaleString("vi-VN")} ₫
- Actual:   ${fee_DS1.toLocaleString("vi-VN")} ₫
- Status:   ${expectedFee_DS1 === fee_DS1 ? "✅ PASSED" : "❌ FAILED"}
`);

const expectedVat_DS1: number = 2_500;
console.log(`[TC_DS1_03] Kiểm tra VAT:
- Expected: ${expectedVat_DS1.toLocaleString("vi-VN")} ₫
- Actual:   ${vat_DS1.toLocaleString("vi-VN")} ₫
- Status:   ${expectedVat_DS1 === vat_DS1 ? "✅ PASSED" : "❌ FAILED"}
`); 

const expectedTotalDebitAmount_DS1: number = 50_027_500;
console.log(`[TC_DS1_04] Kiểm tra tổng trừ:
- Expected: ${expectedTotalDebitAmount_DS1.toLocaleString("vi-VN")} ₫
- Actual:   ${totalDebitAmount_DS1.toLocaleString("vi-VN")} ₫
- Status:   ${expectedTotalDebitAmount_DS1 === totalDebitAmount_DS1 ? "✅ PASSED" : "❌ FAILED"}
`);

const expectedNewBalance_DS1: number = 25_452_500;
console.log(`[TC_DS1_05] Kiểm tra số dư mới:
- Expected: ${expectedNewBalance_DS1.toLocaleString("vi-VN")} ₫
- Actual:   ${remainingBalance_DS1.toLocaleString("vi-VN")} ₫
- Status:   ${expectedNewBalance_DS1 === remainingBalance_DS1 ? "✅ PASSED" : "❌ FAILED"}
`);


// ==========================================
// CHUYỂN TIỀN LẦN 2 (DATA SET 2) - Kế thừa số dư từ DS1
// ==========================================
const initialBalance_DS2: number = remainingBalance_DS1; // 25.452.500 ₫

const transferAmountFromUI_DS2: string = "3.200.000 ₫";
const cleanedTransferAmount_DS2: string = transferAmountFromUI_DS2.replaceAll(".", "").replace("₫", "").trim();
const transferAmount_DS2: number = Number(cleanedTransferAmount_DS2);

// Tính toán DS2
const feeByRate_DS2: number = Math.round(transferAmount_DS2 * FEE_RATE_DECIMAL);
const fee_DS2: number = Math.max(feeByRate_DS2, MIN_TRANSFER_FEE); // Bị chặn sàn tối thiểu 10k
const vat_DS2: number = Math.round(fee_DS2 * VAT_RATE_DECIMAL);
const totalDebitAmount_DS2: number = transferAmount_DS2 + fee_DS2 + vat_DS2;
const newBalance_DS2: number = initialBalance_DS2 - totalDebitAmount_DS2;

// --- TEST REPORT DS2 ---
console.log(`\n=== BIÊN LAI CHUYỂN TIỀN - DATA SET 2 ===`);

const expectedTransferAmount_DS2: number = 3_200_000;
console.log(`[TC_DS2_01] Kiểm tra số tiền muốn chuyển:
- Expected: ${expectedTransferAmount_DS2.toLocaleString("vi-VN")} ₫
- Actual:   ${transferAmount_DS2.toLocaleString("vi-VN")} ₫
- Status:   ${expectedTransferAmount_DS2 === transferAmount_DS2 ? "✅ PASSED" : "❌ FAILED"}
`);  

const expectedFee_DS2: number = 10_000;
console.log(`[TC_DS2_02] Kiểm tra phí:
- Expected: ${expectedFee_DS2.toLocaleString("vi-VN")} ₫
- Actual:   ${fee_DS2.toLocaleString("vi-VN")} ₫
- Status:   ${expectedFee_DS2 === fee_DS2 ? "✅ PASSED" : "❌ FAILED"}
`);

const expectedVat_DS2: number = 1_000;
console.log(`[TC_DS2_03] Kiểm tra VAT:
- Expected: ${expectedVat_DS2.toLocaleString("vi-VN")} ₫
- Actual:   ${vat_DS2.toLocaleString("vi-VN")} ₫
- Status:   ${expectedVat_DS2 === vat_DS2 ? "✅ PASSED" : "❌ FAILED"}
`); 

const expectedTotalDebitAmount_DS2: number = 3_211_000;
console.log(`[TC_DS2_04] Kiểm tra tổng trừ:
- Expected: ${expectedTotalDebitAmount_DS2.toLocaleString("vi-VN")} ₫
- Actual:   ${totalDebitAmount_DS2.toLocaleString("vi-VN")} ₫
- Status:   ${expectedTotalDebitAmount_DS2 === totalDebitAmount_DS2 ? "✅ PASSED" : "❌ FAILED"}
`);

const expectedNewBalance_DS2: number = 22_241_500;
console.log(`[TC_DS2_05] Kiểm tra số dư mới:
- Expected: ${expectedNewBalance_DS2.toLocaleString("vi-VN")} ₫
- Actual:   ${newBalance_DS2.toLocaleString("vi-VN")} ₫
- Status:   ${expectedNewBalance_DS2 === newBalance_DS2 ? "✅ PASSED" : "❌ FAILED"}
`);