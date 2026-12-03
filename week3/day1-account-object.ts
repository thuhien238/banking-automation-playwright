// DỰ ĐOÁN TRƯỚC KHI CHẠY:
// 1. Dòng "myAccount.balance sau khi sửa alias:" sẽ in ra 0 (vì alias trỏ cùng object với myAccount).
// 2. Dòng "snapshot.balance:" sẽ in ra 0 (không phải 25_000_000 vì đã bị sửa thành 0 ở bước alias trước khi spread,
//    và không bị đổi thành 30_000_000 ở bước sau vì snapshot là object tách biệt).
// 3. Dòng "Trước: ... | Sau: ..." sẽ in ra Trước: 30000000 | Sau: 35000000.

// account-object.ts – Tuần 3, buổi 1: Object + type/interface
type AccountStatus = "ACTIVE" | "LOCKED" | "CLOSED";

interface Account {
  readonly accountNumber: string;
  ownerName: string;
  balance: number;
  status: AccountStatus;
  nickname?: string;
}

const myAccount: Account = {
  accountNumber: "0123456789",
  ownerName: "NGUYEN THI HIEN",
  balance: 25_000_000,
  status: "ACTIVE",
};

console.log(myAccount.ownerName);       // dot notation
console.log(myAccount["balance"]);      // bracket notation
console.log(myAccount.nickname);        // optional, không có -> undefined
console.log(myAccount.nickname ?? "(chưa đặt tên gợi nhớ)");

// BẪY 1: gán = KHÔNG copy
const alias = myAccount;
alias.balance = 0;
console.log("myAccount.balance sau khi sửa alias:", myAccount.balance);

// Spread = tạo object mới
const snapshot = { ...myAccount };
myAccount.balance = 30_000_000;
console.log("snapshot.balance:", snapshot.balance, "| myAccount.balance:", myAccount.balance);

// Immutable update: trả về object mới, không đụng object cũ
function deposit(account: Account, amount: number): Account {
  return { ...account, balance: account.balance + amount };
}
const after = deposit(myAccount, 5_000_000);
console.log("Trước:", myAccount.balance, "| Sau:", after.balance);