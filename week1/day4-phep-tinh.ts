// Bài toán chuyển khoản 1.200.000 VND, phí 3.300 VND
const soDuBanDau: number =5_000_000; // Số dư ban đầu
const soTienChuyenKhoan: number = 1_200_000; // Số tiền chuyển khoản
const phiChuyenKhoan: number = 3_300; // Phí chuyển khoản

const tongTru = soTienChuyenKhoan + phiChuyenKhoan;
const soDuConLai = soDuBanDau - tongTru;

console.log("Tổng trừ:", tongTru);
console.log(`Số dư còn lại: ${soDuConLai} VND`);

// Tính lãi không kỳ hạn 6%/năm cho 1 tháng 
const laiSuatNam: number = 0.06; // Lãi suất năm
const soThang: number = 1; // Số tháng
const laiSuatThang: number = (soDuConLai *laiSuatNam)/ 12;
console.log(`Lãi suất tháng (thô)): ${laiSuatThang}`);
console.log(`Lãi suất tháng (làm tròn): ${laiSuatThang.toFixed(2)}`); // Làm tròn 2 chữ số thập phân
console.log (`Lãi suất tháng (làm tròn): ${Math.round(laiSuatThang)}`); // Làm tròn số nguyên

// Đếm số lần chuyển 
let soLanChuyen: number = 0; // Khởi tạo số lần chuyển
soLanChuyen += 1; // Cộng thêm 1 lần chuyển cuối cùng khi số dư còn lại <= 0
soLanChuyen += Math.floor(soDuConLai / tongTru); // Cộng thêm số lần chuyển khi số dư còn lại > 0
soLanChuyen ++; // Cộng thêm 1 lần chuyển cuối cùng khi số dư còn lại <= 0
console.log(`Số lần chuyển: ${soLanChuyen}`);

//Cạm bẫy số thập phân và cách hiển thị đẹp
console.log(0.1 + 0.2); // Kết quả không chính xác do lỗi số học thập phân
console.log((0.1 + 0.2).toFixed(2)); // Hiển thị kết quả đúng với 2 chữ số thập phân
console.log(soDuConLai.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })); // Hiển thị số dư còn lại theo định dạng tiền tệ Việt Nam