// fee-v2.ts – Tuần 2, Buổi 5: Biểu phí chuyển khoản v2.0

// 1. Hằng số ở đầu file
const NAPAS_FREE_THRESHOLD = 500_000;
const NAPAS_RATE_BP = 2; // 0.02% = 2 phần vạn (2 / 10_000)
const NAPAS_FLOOR = 3_000;
const NAPAS_CEILING = 15_000;

const CITAD_RATE_BP = 3; // 0.03% = 3 phần vạn (3 / 10_000)
const CITAD_FLOOR = 10_000;
const CITAD_CEILING = 500_000;

const VIP_DISCOUNT_PERCENT = 50;
const VAT_RATE_PERCENT = 10;
const BASIS_POINT_DIVISOR = 10_000;

// 2. Kiểu dữ liệu kênh chuyển tiền & kiểu kết quả
type Channel = "INTERNAL" | "NAPAS247" | "CITAD";

type FeeBreakdown = {
  rawPercentFee: number;
  percentFeeRounded: number;
  afterClamp: number;
  afterVip: number;
  vat: number;
  totalFee: number;
};

function zeroFee(): FeeBreakdown {
  return {
    rawPercentFee: 0,
    percentFeeRounded: 0,
    afterClamp: 0,
    afterVip: 0,
    vat: 0,
    totalFee: 0,
  };
}

// 3. Các hàm nhỏ, mỗi hàm một nhiệm vụ ứng với từng cột của bảng
function calcRawPercentFee(amount: number, rateBp: number): number {
  return (amount * rateBp) / BASIS_POINT_DIVISOR;
}

function roundPercentFee(rawFee: number): number {
  return Math.round(rawFee);
}

function clampFee(value: number, min: number, max: number): number {
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
}

function applyVipDiscount(feeAfterClamp: number, isVip: boolean): number {
  if (!isVip) {
    return feeAfterClamp;
  }
  const discountFactor = 1 - VIP_DISCOUNT_PERCENT / 100;
  return Math.floor(feeAfterClamp * discountFactor);
}

function calcVat(feeAfterVip: number): number {
  return Math.round(feeAfterVip * (VAT_RATE_PERCENT / 100));
}

// 4. Hàm chính có switch bên trong & return type FeeBreakdown
function calcChannelFee(
  amount: number,
  channel: Channel = "NAPAS247",
  isVip: boolean = false
): FeeBreakdown {
  let rawPercentFee = 0;
  let percentFeeRounded = 0;
  let afterClamp = 0;

  switch (channel) {
    case "INTERNAL":
      // Return sớm vì INTERNAL luôn miễn phí (0 ₫), không qua clamp hay VAT
      return zeroFee();

    case "NAPAS247":
      // Return sớm khi <= ngưỡng miễn phí để tách rõ nhánh 0 ₫ khỏi nhánh tính phí
      if (amount <= NAPAS_FREE_THRESHOLD) {
        return zeroFee();
      }
      rawPercentFee = calcRawPercentFee(amount, NAPAS_RATE_BP);
      percentFeeRounded = roundPercentFee(rawPercentFee);
      afterClamp = clampFee(percentFeeRounded, NAPAS_FLOOR, NAPAS_CEILING);
      break; // Break để đi tiếp xuống đoạn tính VIP, VAT và tổng phí chung

    case "CITAD":
      rawPercentFee = calcRawPercentFee(amount, CITAD_RATE_BP);
      percentFeeRounded = roundPercentFee(rawPercentFee);
      afterClamp = clampFee(percentFeeRounded, CITAD_FLOOR, CITAD_CEILING);
      break; // Break để đi tiếp xuống đoạn tính VIP, VAT và tổng phí chung

    default:
      // Ném lỗi rõ ràng nếu nhận kênh lạ ở runtime thay vì im lặng trả về 0 ₫
      throw new Error("Kênh chuyển khoản không hợp lệ: " + String(channel));
  }

  const afterVip = applyVipDiscount(afterClamp, isVip);
  const vat = calcVat(afterVip);
  const totalFee = afterVip + vat;

  return {
    rawPercentFee,
    percentFeeRounded,
    afterClamp,
    afterVip,
    vat,
    totalFee,
  };
}

// 5. Helper test startSuite / check / endSuite(expectedTotal)
let suiteName = "";
let totalCount = 0;
let passedCount = 0;
let failedCount = 0;

function startSuite(name: string): void {
  suiteName = name;
  totalCount = 0;
  passedCount = 0;
  failedCount = 0;
  console.log("=== START SUITE: " + suiteName + " ===");
}

function check(tcId: string, expected: unknown, actual: unknown): void {
  totalCount = totalCount + 1;
  if (JSON.stringify(expected) === JSON.stringify(actual)) {
    passedCount = passedCount + 1;
    console.log("[PASS] " + tcId);
  } else {
    failedCount = failedCount + 1;
    console.log("[FAIL] " + tcId, { expected, actual });
  }
}

function endSuite(expectedTotal: number): void {
  const countOk = totalCount === expectedTotal;
  console.log(
    "=== END SUITE: " +
      suiteName +
      " | Passed: " +
      passedCount +
      "/" +
      totalCount +
      " | Failed: " +
      failedCount +
      " | Count OK (" +
      expectedTotal +
      "): " +
      countOk +
      " ==="
  );
}

// 6. Chạy đủ 14 TC
startSuite("Biểu phí chuyển khoản v2.0 - 14 TC");

check("T01", zeroFee(), calcChannelFee(500_000));
check(
  "T02",
  { rawPercentFee: 100.0002, percentFeeRounded: 100, afterClamp: 3_000, afterVip: 3_000, vat: 300, totalFee: 3_300 },
  calcChannelFee(500_001, "NAPAS247", false)
);
check(
  "T03",
  { rawPercentFee: 6_000, percentFeeRounded: 6_000, afterClamp: 10_000, afterVip: 5_000, vat: 500, totalFee: 5_500 },
  calcChannelFee(20_000_000, "CITAD", true)
);
check(
  "T04",
  { rawPercentFee: 20_000, percentFeeRounded: 20_000, afterClamp: 15_000, afterVip: 7_500, vat: 750, totalFee: 8_250 },
  calcChannelFee(100_000_000, "NAPAS247", true)
);
check(
  "T05",
  { rawPercentFee: 600_000, percentFeeRounded: 600_000, afterClamp: 500_000, afterVip: 500_000, vat: 50_000, totalFee: 550_000 },
  calcChannelFee(2_000_000_000, "CITAD", false)
);
check(
  "T06",
  { rawPercentFee: 45_000, percentFeeRounded: 45_000, afterClamp: 45_000, afterVip: 22_500, vat: 2_250, totalFee: 24_750 },
  calcChannelFee(150_000_000, "CITAD", true)
);
check("T07", zeroFee(), calcChannelFee(500_000, "NAPAS247", true));
check("T08", zeroFee(), calcChannelFee(50_000_000, "INTERNAL", true));
check(
  "T09",
  { rawPercentFee: 3_000, percentFeeRounded: 3_000, afterClamp: 3_000, afterVip: 3_000, vat: 300, totalFee: 3_300 },
  calcChannelFee(15_000_000, "NAPAS247", false)
);
check(
  "T14",
  { rawPercentFee: 3_001, percentFeeRounded: 3_001, afterClamp: 3_001, afterVip: 1_500, vat: 150, totalFee: 1_650 },
  calcChannelFee(15_005_000, "NAPAS247", true)
);
check(
  "T15",
  { rawPercentFee: 5_000, percentFeeRounded: 5_000, afterClamp: 5_000, afterVip: 5_000, vat: 500, totalFee: 5_500 },
  calcChannelFee(25_000_000, "NAPAS247", false)
);
check(
  "T16",
  { rawPercentFee: 2_000, percentFeeRounded: 2_000, afterClamp: 3_000, afterVip: 3_000, vat: 300, totalFee: 3_300 },
  calcChannelFee(10_000_000, "NAPAS247")
);
check(
  "T17",
  { rawPercentFee: 3_110, percentFeeRounded: 3_110, afterClamp: 3_110, afterVip: 1_555, vat: 156, totalFee: 1_711 },
  calcChannelFee(15_550_000, "NAPAS247", true)
);
check(
  "T18",
  { rawPercentFee: 10384.5, percentFeeRounded: 10_385, afterClamp: 10_385, afterVip: 10_385, vat: 1_039, totalFee: 11_424 },
  calcChannelFee(34_615_000, "CITAD", false)
);

endSuite(14);