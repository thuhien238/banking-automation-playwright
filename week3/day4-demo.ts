// day4-demo.ts – Tuần 3, Buổi 4: sort / find / some / every / nhóm bằng reduce
// Chạy: npx tsx week3/day4-demo.ts

type TxnType = "CREDIT" | "DEBIT";
type TxnStatus = "SUCCESS" | "FAILED";

interface Transaction {
  readonly id: string;
  readonly type: TxnType;
  readonly amount: number;
  readonly status: TxnStatus;
}

const txns: readonly Transaction[] = [
  { id: "T01", type: "CREDIT", amount: 10_000, status: "SUCCESS" },
  { id: "T02", type: "DEBIT", amount: 9_000, status: "FAILED" },
  { id: "T03", type: "DEBIT", amount: 200_000, status: "SUCCESS" },
  { id: "T04", type: "CREDIT", amount: 200_000, status: "SUCCESS" },
];

// 1) Bẫy sort mặc định: so sánh theo CHUỖI, không theo số
const amounts = txns.map((t) => t.amount);       // [10000, 9000, 200000, 200000]
console.log("1:", [...amounts].sort());          // ?

// 2) sort có comparator: âm → a đứng trước, dương → b đứng trước
console.log("2:", [...amounts].sort((a, b) => b - a)); // ?

// 3) sort SỬA mảng gốc (in-place) → luôn copy trước bằng [...arr]
const copy = [...amounts];
const sorted = copy.sort((a, b) => a - b);
console.log("3:", sorted === copy);              // ? (cùng tham chiếu?)

// 4) Sort object theo amount giảm dần; bằng nhau giữ thứ tự cũ (sort ổn định – stable)
const byAmountDesc = [...txns].sort((a, b) => b.amount - a.amount);
console.log("4:", byAmountDesc.map((t) => t.id).join(","));  // ?

// 5) find trả PHẦN TỬ ĐẦU TIÊN thoả điều kiện, không có thì undefined
const firstDebit = txns.find((t) => t.type === "DEBIT" && t.status === "SUCCESS");
console.log("5:", firstDebit?.id);               // ?  (?. : nếu undefined thì không đọc .id)
console.log("5b:", txns.find((t) => t.amount > 1_000_000)); // ?

// 6) some = "có ít nhất 1", every = "tất cả"; với mảng rỗng thì sao?
console.log("6:", txns.some((t) => t.status === "FAILED"), txns.every((t) => t.amount > 0)); // ?
const empty: Transaction[] = [];
console.log("6b:", empty.some((t) => t.status === "FAILED"), empty.every((t) => t.status === "SUCCESS")); // ?

// 7) Nhóm (group by) bằng reduce vào Record – giống GROUP BY trong SQL
const totalsByType = txns
  .filter((t) => t.status === "SUCCESS")
  .reduce<Record<TxnType, number>>(
    (acc, t) => ({ ...acc, [t.type]: acc[t.type] + t.amount }),
    { CREDIT: 0, DEBIT: 0 },                     // khởi tạo ĐỦ key → không bao giờ undefined
  );
console.log("7:", totalsByType);                 // ?

// 8) Duyệt Record bằng Object.entries → mảng các cặp [key, value]
for (const [type, total] of Object.entries(totalsByType)) {
  console.log(`8: ${type} = ${total.toLocaleString("vi-VN")} ₫`);
}