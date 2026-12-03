// buoi05-demo.ts — Chuyển đổi dữ liệu & tính lãi
// 1) Type annotation
const accountName: string = "NGUYEN THI HIEN";
let balance: number = 20_000_000;
const isActive: boolean = true;
// balance = "20 triệu"; // ❌ bỏ comment dòng này để xem TypeScript báo lỗi

// 2) Dữ liệu lấy từ UI/API thường là STRING
const amountFromUI: string = "1.500.000 ₫";
console.log(typeof amountFromUI); // string

// Bẫy kinh điển: string + number = nối chuỗi
console.log("100" + 50); // "10050" chứ không phải 150

// 3) Làm sạch rồi chuyển sang number
const cleaned: string = amountFromUI.replaceAll(".", "").replace("₫", "").trim();
const amount: number = Number(cleaned);
console.log(cleaned, typeof cleaned); // 1500000 string
console.log(amount, typeof amount);   // 1500000 number
console.log(Number("abc"));           // NaN = Not a Number

// 4) Phần trăm -> thập phân: chia 100 MỘT lần, đặt tên rõ ràng
const ratePercent: number = 4.8;               // 4,8%/năm
const rateDecimal: number = ratePercent / 100; // 0.048
const days: number = 90;

// 5) Tính đầy đủ, CHỈ làm tròn ở bước cuối
const interestRaw: number = (amount * rateDecimal * days) / 365;
const interest: number = Math.round(interestRaw);
console.log(interestRaw); // 17753.424657534248
console.log(interest);    // 17753

// 6) In theo kiểu Expected vs Actual
const expectedInterest: number = 17753; // tự tính tay TRƯỚC khi chạy
console.log(`Expected: ${expectedInterest.toLocaleString("vi-VN")} ₫ | Actual: ${interest.toLocaleString("vi-VN")} ₫`);

balance = balance - amount;
console.log(`Số dư mới của ${accountName}: ${balance.toLocaleString("vi-VN")} ₫ (active: ${isActive})`);