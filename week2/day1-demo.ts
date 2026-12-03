// week-02/day1-demo.ts
// Chạy: npx tsx week-02/day1-demo.ts

// ===== Cấu hình (giống "Test data / Precondition" trong test case) =====
const MIN_AMOUNT: number = 10_000;          // tối thiểu mỗi giao dịch
const PER_TXN_LIMIT: number = 50_000_000;   // hạn mức mỗi giao dịch
const OTP_THRESHOLD: number = 10_000_000;   // từ mức này trở lên phải dùng Smart OTP

// ===== Input (giống "Test step") =====
const balance: number = 20_000_000;
const amount: number = 25_000_000;

// ===== 1. Toán tử so sánh: luôn trả về boolean =====
console.log("amount >= OTP_THRESHOLD :", amount >= OTP_THRESHOLD); // true
console.log("amount >  OTP_THRESHOLD :", amount > OTP_THRESHOLD);  // false  <- khác nhau đúng ở giá trị biên!
console.log("amount <= balance       :", amount <= balance);       // true
console.log("amount !== 0            :", amount !== 0);            // true

// ===== 2. if / else if / else: chạy ĐÚNG MỘT nhánh, từ trên xuống =====
let result: string;

if (amount < MIN_AMOUNT) {
  result = "Từ chối: dưới số tiền tối thiểu";
} else if (amount > PER_TXN_LIMIT) {
  result = "Từ chối: vượt hạn mức mỗi giao dịch";
} else if (amount > balance) {
  result = "Từ chối: số dư không đủ";
} else if (amount >= OTP_THRESHOLD) {
  result = "Hợp lệ: yêu cầu Smart OTP";
} else {
  result = "Hợp lệ: xác thực bằng SMS OTP";
}

console.log(`Số tiền ${amount.toLocaleString("vi-VN")} ₫ -> ${result}`);

// ===== 3. Bẫy: so sánh hai STRING là so theo thứ tự chữ cái, không theo giá trị =====
console.log('"9" > "10"  :', "9" > "10"); // true  (so ký tự '9' với '1')
console.log(' 9  >  10   :', 9 > 10);     // false