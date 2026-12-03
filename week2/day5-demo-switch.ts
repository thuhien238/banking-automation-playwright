// demo-switch.ts – Tuần 2, Buổi 5
type ErrorCode = "E01" | "E02" | "E03";

function getErrorMessage(code: ErrorCode): string {
  switch (code) {
    case "E01":
      return "Số tiền không hợp lệ";
    case "E02":
      return "Vượt hạn mức giao dịch";
    case "E03":
      return "Số dư không đủ";
    default:
      return "Lỗi không xác định";
  }
}

// Default parameter: không truyền thì dùng giá trị mặc định
function formatVnd(amount: number, suffix: string = " ₫"): string {
  return amount.toLocaleString("vi-VN") + suffix;
}

// Optional parameter: có thể không truyền, khi đó giá trị là undefined
function greet(name: string, title?: string): string {
  if (title === undefined) {
    return `Xin chào ${name}`;
  }
  return `Xin chào ${title} ${name}`;
}

// Bẫy fall-through: quên break thì chạy tràn xuống case dưới
function tierLabel(tier: number): string {
  let label = "";
  switch (tier) {
    case 1:
      label = "Silver";
    // quên break ở đây!
    case 2:
      label = "Gold";
      break;
    default:
      label = "Standard";
  }
  return label;
}

console.log(getErrorMessage("E02"));
console.log(formatVnd(13403710));
console.log(formatVnd(500, " VND"));
console.log(greet("Hiền"));
console.log(greet("Hiền", "chị"));
console.log(`tier 1 -> ${tierLabel(1)} (mong đợi Silver)`);