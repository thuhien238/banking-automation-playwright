const balanceText = "42.300.000 ₫";
const transferText = "8.750.000";
const feePercent = 0.02; // phí 0,02% số tiền chuyển
const vatPercent = 10;   // VAT 10% tính trên phí

const balance = Number(balanceText.replaceAll(".", "").replace("₫", "").trim());
const transfer = Number(transferText.replaceAll(".", ""));
const fee = Math.round(transfer * feePercent);
const vat = Math.round(fee * (vatPercent / 100));
const totalDebit = transfer + fee + vat;
const newBalance = balance - totalDebit;

console.log("Phí: " + fee + " ₫, VAT: " + vat + " ₫");
console.log("Tổng trừ: " + transfer + fee + vat + " ₫");
console.log(`Số dư mới: ${newBalance.toLocaleString()} ₫`);