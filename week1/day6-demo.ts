// day6-demo.ts — Buổi 6: parse số tiền từ chuỗi
console.log("1.", Number("50000000"));     // 50000000
console.log("2.", Number(""));             // 0
console.log("3.", Number("   "));          // 0
console.log("4.", Number("50,000,000"));   // NaN 
console.log("5.", Number("50.000.000"));   // NaN
console.log("6.", Number("12abc"));        // NaN
console.log("7.", parseInt("12abc"));      // 12
console.log("8.", Number.isNaN(Number("abc"))); // true
console.log("9.", Number.isNaN(Number("")));    // false

// Làm sạch chuỗi tiền tệ rồi mới chuyển
const balanceRaw: string = "125,500,000 ₫";
const balance: number = Number(balanceRaw.replaceAll(",", "").replaceAll("₫", "").trim());
console.log("10.", balance, typeof balance); // 125500000 "number"