// Bài mẫu: Hồ sơ tài khoản ngân hàng
console.log("Xin chào, mình là Hiền! Đây là bài mẫu về hồ sơ tài khoản ngân hàng.");

// Thông tin không đổi -> const
const accountNumber: string = "1234567890";
const customerName: string = "Phạm Huy Hoàng";
// Thông tin có thể thay đổi -> let
let accountBalance: number = 1000000; // Số dư tài khoản ban đầu
let isActive: boolean = true; // Trạng thái hoạt động của tài khoản

console.log(`Số tài khoản: ${accountNumber}`);
console.log(`Tên khách hàng: ${customerName}`);
console.log(`Số dư tài khoản: ${accountBalance} VND`);
console.log(`Tài khoản đang hoạt động: ${isActive}`);

// Khách rút tiền: gán giá trị mới cho biến let 
accountBalance -= 200000; // Rút tiền khỏi tài khoản
accountBalance += 500000; // Nạp tiền vào tài khoản
console.log(`Sau khi thực hiện giao dịch, số dư tài khoản: ${accountBalance} VND`);
// typeof: hỏi máy "biến này là kiểu dữ liệu gì?"
console.log(typeof accountNumber); // string
console.log(typeof accountBalance); // number
console.log(typeof isActive); // boolean   
      