// ===== Cấu hình (giống tuần 1) =====
const FEE_PERCENT = 0.05;          // 0,05%
const FEE_RATE = FEE_PERCENT / 100; // quy đổi % → số thập phân
const MIN_FEE = 10_000;
const VAT_RATE = 10 / 100;

// ===== Định nghĩa function =====
// Tên hàm: động từ + danh từ, mô tả đúng việc hàm làm
function calculateFee(amount: number): number {
  const percentFee = Math.round(amount * FEE_RATE); // làm tròn khi chốt khoản phí %
  const appliedFee = Math.max(percentFee, MIN_FEE); // áp phí tối thiểu
  return appliedFee;
}

function calculateVat(fee: number): number {
  return Math.round(fee * VAT_RATE);
}

function formatVnd(value: number): string {
  return value.toLocaleString("vi-VN") + " ₫";
}

// Hàm void: chỉ in ra, không trả về gì
function printLine(label: string, value: number): void {
  console.log(`${label.padEnd(10)}: ${formatVnd(value)}`);
}

// ===== Gọi function =====
const amount = 50_000_000;
const fee = calculateFee(amount); // argument = 50_000_000
const vat = calculateVat(fee);    // dùng kết quả của hàm trước làm input

printLine("Số tiền", amount); // 50.000.000 ₫
printLine("Phí", fee);        // 25.000 ₫
printLine("VAT", vat);        // 2.500 ₫

// Cùng một hàm, khác test data → giống chạy lại test case với bộ data khác
printLine("Phí 2tr", calculateFee(2_000_000)); // 10.000 ₫ (phí tối thiểu)

function check(tcId: string, label: string, expected: number, actual: number): boolean {
  const passed = expected === actual;
  const status = passed ? "PASSED" : "FAILED";
  console.log(`${tcId} | ${label} | Expected: ${expected} | Actual: ${actual} | ${status}`);
  return passed;
}

check("TC01", "Phí", 25_000, calculateFee(50_000_000));
check("TC02", "Phí tối thiểu", 10_000, calculateFee(2_000_000));
