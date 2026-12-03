// Thông tin gửi tiết kiệm
const principal: number = 50_000_000; // Số tiền gửi ban đầu
const interestRate: number = 0.047; // Lãi suất hàng năm (4.7%)
const timeInMonths: number = 6; // Thời gian gửi (6 tháng)

// 1. Tính tiền lãi cuối kỳ (làm tròn đến đồng)
const rawInterest: number = (principal * interestRate * timeInMonths) / 12;
const totalInterest: number = Math.round(rawInterest);

// 2. Tổng nhận cuối kỳ = Gốc + Lãi đã làm tròn
const totalMaturity: number = principal + totalInterest;

// 3. Tiền lãi trung bình mỗi tháng (làm tròn đến đồng)
const averageMonthlyInterest: number = Math.round(totalInterest / timeInMonths);

// Hiển thị kết quả
console.log("=== Kết quả gửi tiết kiệm ===");
console.log(`Số tiền gửi ban đầu: ${principal.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`);
console.log(`Lãi suất hàng năm: ${(interestRate * 100).toFixed(2)}%`);
console.log(`Thời gian gửi: ${timeInMonths} tháng`);
console.log(`Tiền lãi trung bình mỗi tháng: ${averageMonthlyInterest.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`);
console.log(`Số tiền lãi kiếm được sau ${timeInMonths} tháng: ${totalInterest.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`);
console.log(`Tổng số tiền sau ${timeInMonths} tháng: ${totalMaturity.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`);

// Nhận xét: Làm tròn số tại các bước tính toán để tranh sai sót và thiếu dù chỉ 1 đồng
// Thử thách 
const totalDays: number = 185;
const daysPerMonth : number = 30;

// Dùng Math.floor() để lấy phần nguyên của phép chia (bỏ phần thập phân)
const months: number = Math.floor(totalDays / daysPerMonth);
// Dùng toán tử chia lấy dư (%) để lấy số ngày lẻ còn lại

const remainingDays: number = totalDays % daysPerMonth;

// Hiển thị kết quả
console.log("=== QUY ĐỔI THỜI GIAN ===");
console.log(`${totalDays} ngày = ${months} tháng ${remainingDays} ngày`);