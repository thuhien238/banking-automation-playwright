// Thông tin chuyển khoản
const availableBalance: number = 15_750_000 ; // Số dư tài khoản
const amount: number = 2_345_000; // Số tiền chuyển

// Tính phí
const rawBaseFee: number = (amount * 5) / 10000; // Phí chuyển khoản
const baseFee: number = Math.round(rawBaseFee); // Làm tròn phí chuyển khoản

// Tính VAT
const rawVat: number = baseFee * 0.1; // VAT 10% của phí chuyển khoản
const vat: number = Math.round(rawVat); // Làm tròn VAT

// Tính tổng phí
const totalFee: number = baseFee + vat; // Tổng phí chuyển khoản

// Tính số dư còn lại sau khi chuyển khoản
const remainingBalance: number = availableBalance - amount - totalFee; // Số dư còn lại


// Hiển thị kết quả
console.log(`Số dư ban đầu: ${availableBalance.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`);
console.log(`Số tiền chuyển: ${amount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`);
console.log(`Phí chuyển khoản: ${baseFee.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`);
console.log(`VAT (10%): ${vat.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`);
console.log(`Tổng phí chuyển khoản: ${totalFee.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`);
console.log(`Số dư còn lại sau khi chuyển khoản: ${remainingBalance.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}`);

// Nhận xét: Bẫy nhân số thập phân -> Chuyển từ (amout * 0.0005) sang (amount * 5 / 10000) để tránh lỗi làm tròn số thập phân.
