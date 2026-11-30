import * as XLSX from "xlsx";
import { getEffectivePrice } from "../financeCalculator";

export async function readExcelFile(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  return XLSX.utils.sheet_to_json(worksheet, { defval: "" });
}

export function parseSignedNumber(val) {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  const cleaned = String(val).replace(/[,원₩\s]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export function normalizeDateStr(val, fallbackDate = "2026-11-01") {
  if (!val) return fallbackDate;
  if (typeof val === "number") {
    const utcDays = Math.floor(val - 25569);
    const d = new Date(utcDays * 86400 * 1000);
    return d.toISOString().slice(0, 10);
  }
  const str = String(val).trim().replace(/\./g, "-").replace(/\//g, "-");
  const match = str.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (match) {
    return `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
  }
  return fallbackDate;
}

export function resolveProductCode({
  broadcaster,
  rawProductName,
  rawColorName,
  products = [],
  mappings = [],
}) {
  const combinedRaw = `${rawProductName || ""} ${rawColorName || ""}`.trim().toLowerCase();

  const exactMap = mappings.find(
    (m) =>
      (!m.broadcaster || m.broadcaster === broadcaster) &&
      (m.rawName?.trim().toLowerCase() === rawProductName?.trim().toLowerCase() ||
        m.rawName?.trim().toLowerCase() === combinedRaw)
  );
  if (exactMap && exactMap.mappedProductCode) {
    const prod = products.find((p) => p.productCode === exactMap.mappedProductCode);
    return {
      productCode: exactMap.mappedProductCode,
      brand: prod?.brand || "",
      model: prod?.model || rawProductName,
      color: prod?.color || rawColorName || "-",
      matched: true,
    };
  }

  const keywordMatch = products.find((p) => {
    const codeHit = p.productCode && combinedRaw.includes(p.productCode.toLowerCase());
    const modelHit = p.model && combinedRaw.includes(p.model.toLowerCase());
    return codeHit || modelHit;
  });

  if (keywordMatch) {
    return {
      productCode: keywordMatch.productCode,
      brand: keywordMatch.brand,
      model: keywordMatch.model,
      color: rawColorName || keywordMatch.color || "-",
      matched: true,
    };
  }

  return {
    productCode: "",
    brand: "",
    model: rawProductName || "미분류상품",
    color: rawColorName || "-",
    matched: false,
  };
}

const BROADCASTER_PARSERS = {
  default: (rows, context) =>
    rows.map((row, idx) => {
      const rawName =
        row["상품명"] || row["방송상품명"] || row["품목명"] || row["상품"] || `행_${idx + 1}`;
      const rawColor = row["컬러명"] || row["색상"] || row["옵션"] || row["컬러"] || "";
      const orderDate = normalizeDateStr(
        row["기준일자"] || row["주문일자"] || row["방송일자"] || row["정산일자"],
        `${context.settlementMonth}-15`
      );

      const resolved = resolveProductCode({
        broadcaster: context.broadcaster,
        rawProductName: rawName,
        rawColorName: rawColor,
        products: context.products,
        mappings: context.mappings,
      });

      const qty = parseSignedNumber(
        row["판매수량"] ?? row["주문수량"] ?? row["순주문수량"] ?? row["수량"]
      );
      const salesAmount = parseSignedNumber(
        row["매출금액"] ?? row["주문금액"] ?? row["취급고"] ?? row["매출"]
      );

      const matchedProduct = context.products.find(
        (p) => p.productCode === resolved.productCode
      );
      const effectiveUnitPrice = matchedProduct
        ? getEffectivePrice(matchedProduct.priceHistory, orderDate)
        : 0;

      const rawSettlement =
        row["정산금액"] ?? row["지급액"] ?? row["정산액"] ?? null;
      const settlementAmount =
        rawSettlement !== null && rawSettlement !== ""
          ? parseSignedNumber(rawSettlement)
          : Math.round(qty * effectiveUnitPrice);

      return {
        tempId: `${Date.now()}_${idx}`,
        settlementMonth: context.settlementMonth,
        orderDate,
        broadcaster: context.broadcaster,
        vendor: context.vendor,
        brand: resolved.brand || row["브랜드"] || "미지정",
        productCode: resolved.productCode,
        rawProductName: rawName,
        rawColorName: rawColor,
        productName: resolved.model || rawName,
        colorName: resolved.color || rawColor || "-",
        qty,
        salesAmount,
        settlementAmount,
        appliedUnitPrice: effectiveUnitPrice,
        matched: resolved.matched,
      };
    }),
};

export function parseBroadcasterSettlementRows(rows, context) {
  const parser = BROADCASTER_PARSERS[context.broadcaster] || BROADCASTER_PARSERS.default;
  return parser(rows, context);
}