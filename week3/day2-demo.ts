type TxnType = "CREDIT" | "DEBIT";       // CREDIT = ghi có (tiền vào), DEBIT = ghi nợ (tiền ra)
type TxnStatus = "SUCCESS" | "FAILED";

interface Transaction {
  readonly id: string;
  readonly type: TxnType;
  readonly amount: number;
  readonly status: TxnStatus;
  readonly note: string;
}

// readonly Transaction[]: mảng chỉ đọc, không push/sửa được
const history: readonly Transaction[] = [
  { id: "T001", type: "CREDIT", amount: 15_000_000, status: "SUCCESS", note: "Lương tháng 11" },
  { id: "T002", type: "DEBIT",  amount: 2_500_000,  status: "SUCCESS", note: "Tiền điện" },
  { id: "T003", type: "DEBIT",  amount: 50_000_000, status: "FAILED",  note: "Chuyển khoản vượt số dư" },
];

console.log("Số giao dịch:", history.length);                   // 3
console.log("Giao dịch đầu:", history[0].id);                   // index 0
console.log("Giao dịch cuối:", history[history.length - 1].id); // index length - 1
console.log("Index ngoài mảng:", history[99]);                  // undefined, KHÔNG báo lỗi!

// for cổ điển: dùng khi cần index
for (let i = 0; i < history.length; i++) {
  console.log(`#${i} ${history[i].id} ${history[i].type} ${history[i].amount}`);
}

// for...of + continue: "SUM(amount) WHERE status = SUCCESS AND type = DEBIT"
let totalDebitSuccess = 0;
for (const txn of history) {
  if (txn.status !== "SUCCESS") break; // bỏ qua giao dịch lỗi
  if (txn.type === "DEBIT") totalDebitSuccess += txn.amount;
}
console.log("Tổng chi thành công:", totalDebitSuccess.toLocaleString("vi-VN"), "₫");

// push vào mảng MỚI do mình tạo (không đụng history)
const failedIds: string[] = [];
for (const txn of history) {
  if (txn.status === "FAILED") failedIds.push(txn.id);
}
console.log("Giao dịch lỗi:", failedIds);

// Immutable update: tạo mảng mới, history giữ nguyên
const newTxn: Transaction = { id: "T004", type: "CREDIT", amount: 500_000, status: "SUCCESS", note: "Hoàn tiền" };
const nextHistory = [...history, newTxn];
console.log("Cũ:", history.length, "| Mới:", nextHistory.length); // 3 | 4
//history.push(newTxn); // bỏ comment để thấy lỗi TS2339 trong VS Code