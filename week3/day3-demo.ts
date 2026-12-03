type TxnType = "CREDIT" | "DEBIT";
type TxnStatus = "SUCCESS" | "FAILED";
interface Transaction {
  readonly id: string;
  readonly type: TxnType;
  readonly amount: number;
  readonly status: TxnStatus;
}

const txns: readonly Transaction[] = [
  { id: "T01", type: "CREDIT", amount: 5_000_000, status: "SUCCESS" },
  { id: "T02", type: "DEBIT", amount: 1_200_000, status: "SUCCESS" },
  { id: "T03", type: "DEBIT", amount: 9_000_000, status: "FAILED" },
  { id: "T04", type: "DEBIT", amount: 300_000, status: "SUCCESS" },
];

// 1. filter: giữ phần tử thoả điều kiện → mảng MỚI
const successTxns = txns.filter((t) => t.status === "SUCCESS");
console.log("1. filter SUCCESS:", successTxns.map((t) => t.id));

// 2. map: biến đổi TỪNG phần tử → mảng MỚI, CÙNG số phần tử
const ids = txns.map((t) => t.id);
console.log("2. map id:", ids, "| length:", ids.length);

// 3. find: phần tử ĐẦU TIÊN thoả điều kiện; không có → undefined
const firstFailed = txns.find((t) => t.status === "FAILED");
console.log("3. find FAILED đầu tiên:", firstFailed?.id); // ?. : nếu undefined thì không đọc .id
const pending = txns.find((t) => t.amount > 100_000_000);
console.log("3b. find không thấy:", pending);

// 4. some / every: trả boolean
console.log("4. some FAILED?", txns.some((t) => t.status === "FAILED"));
console.log("4b. every amount > 0?", txns.every((t) => t.amount > 0));

// 5. reduce: gộp cả mảng thành MỘT giá trị; 0 là giá trị khởi tạo của sum
const totalDebit = txns
  .filter((t) => t.status === "SUCCESS" && t.type === "DEBIT")
  .reduce((sum, t) => sum + t.amount, 0);
console.log("5. tổng DEBIT thành công:", totalDebit);

// 6. Bẫy: reduce KHÔNG có giá trị khởi tạo trên mảng rỗng
try {
  const empty: number[] = [];
  empty.reduce((sum, x) => sum + x);
} catch (err) {
  console.log("6. reduce mảng rỗng:", (err as Error).message);
}

// 7. Mảng gốc không đổi
console.log("7. txns.length vẫn là:", txns.length);