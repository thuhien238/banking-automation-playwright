// Thông tin không đổi -> const
const accountNumberSavings: string = "0987654321";
const customerName: string = "Nguyễn Văn A";

//Thông tin có thể thay đổi -> let
let identificationNumber: string = "123456789"; // Số CMND/CCCD của khách hàng
let balanceSavings: number = 5000; // Số dư tài khoản tiết kiệm ban đầu
let isEkycVerified: boolean = false; // Khách đã xác thực eKYC chưa
let term : string = "12"; // Kỳ hạn gửi tiết kiệm (tháng)

// In "Thông tin tài khoản tiết kiệm"
console.log(`Số tài khoản tiết kiệm: ${accountNumberSavings}`);
console.log(`Tên khách hàng: ${customerName}`);
console.log(`Số CMND/CCCD: ${identificationNumber}`);
console.log(`Số dư tài khoản tiết kiệm: ${balanceSavings} VND`);
console.log(`eKYC đang hoạt động: ${isEkycVerified}`);
console.log(`Kỳ hạn gửi tiết kiệm: ${term} tháng`);

// Cập nhật trạng thái
isEkycVerified = true; // Khách vừa hoàn thành xác thực eKYC
balanceSavings += 100000; // Khách vừa nạp thêm tiền vào tài khoản tiết kiệm

// In thông tin tài khoản tiết kiệm sau khi cập nhật
console.log(`eKYC đang hoạt động: ${isEkycVerified}`);
console.log(`Số dư tài khoản tiết kiệm sau khi nạp thêm: ${balanceSavings} VND`);

// typeof: hỏi máy "biến này là kiểu dữ liệu gì?"
console.log(typeof accountNumberSavings); // string
console.log(typeof balanceSavings); // number
console.log(typeof isEkycVerified); // boolean
console.log(typeof term); // string 
