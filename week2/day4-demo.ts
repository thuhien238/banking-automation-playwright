// file: week02/buoi2-demo.ts
type Result = { ok: boolean; code: string };

const MIN_AMOUNT = 10_000;
const MAX_PER_TX = 50_000_000;

// Hàm nhỏ, chỉ làm 1 việc, trả về boolean
function isValidAmount(amount: number): boolean {
  return Number.isInteger(amount) && amount >= MIN_AMOUNT && amount <= MAX_PER_TX;
}

// Guard clause: gặp lỗi là return ngay
function checkBalance(amount: number, fee: number, balance: number): Result {
  if (!isValidAmount(amount)) {
    return { ok: false, code: "E01" };
  }
  if (amount + fee > balance) {
    return { ok: false, code: "E04" };
  }
  return { ok: true, code: "OK" };
}

// Hàm assert dùng chung: thay cho 9 khối code copy-paste ở tuần 1
let passed = 0;
let failed = 0;

function check(tcId: string, expected: string, actual: string): boolean {
  const isPass = expected === actual;
  if (isPass) {
    passed++;
  } else {
    failed++;
  }
  console.log(`${tcId} | Expected: ${expected} | Actual: ${actual} | ${isPass ? "PASSED" : "FAILED"}`);
  return isPass;
}

check("D01", "OK",  checkBalance(1_000_000, 0, 5_000_000).code);
check("D02", "E04", checkBalance(4_999_000, 1_001, 5_000_000).code); // thiếu 1 đồng
check("D03", "E01", checkBalance(9_999, 0, 5_000_000).code);         // dưới mức tối thiểu
check("D04", "E01", checkBalance(1.5, 0, 5_000_000).code);           // không phải số nguyên
console.log(`Tổng: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);

// Thí nghiệm short-circuit: quan sát dòng nào được in
function trace(label: string, value: boolean): boolean {
  console.log(`  -> đã chạy ${label}`);
  return value;
}
console.log("AND:", trace("vế trái", false) && trace("vế phải", true));
console.log("OR :", trace("vế trái", true)  || trace("vế phải", false));