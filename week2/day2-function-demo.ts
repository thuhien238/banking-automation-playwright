// ===== Cấu hình (giống bài tuần 1) =====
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

// ===== Function kiểm tra (giống "assert" trong tab Tests của Postman) =====
function check(testName: string, expected: number, actual: number): boolean {
  const passed = expected === actual;
  console.log(
    `${passed ? "PASSED" : "FAILED"} | ${testName} | Expected: ${expected.toLocaleString("vi-VN")} | Actual: ${actual.toLocaleString("vi-VN")}`
  );
  return passed;
}

// ===== Test case: mỗi TC chỉ 1 dòng =====
check("TC01 - Phí 0,05% của 50.000.000", 25000, calculateFee(50000000));
check("TC06 - Phí tối thiểu khi chuyển 2.000.000", 10000, calculateFee(2000000));
check("VAT 10% của phí 25.000", 2500, calculateVat(25000));

console.log("50000000" * 2);
console.log("50000000" + 1000);