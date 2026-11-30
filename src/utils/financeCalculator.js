export function getEffectivePrice(priceHistory = [], targetDate) {
  if (!priceHistory.length) return 0;
  const sorted = [...priceHistory].sort(
    (a, b) => new Date(a.effectiveDate) - new Date(b.effectiveDate)
  );
  let appliedPrice = sorted[0].price;
  for (const entry of sorted) {
    if (new Date(entry.effectiveDate) <= new Date(targetDate)) {
      appliedPrice = entry.price;
    } else {
      break;
    }
  }
  return Number(appliedPrice) || 0;
}

export function calculateLiveMetrics({
  targetQty = 0,
  targetAmount = 0,
  actualQty = 0,
  actualAmount = 0,
  conversionRate = 100,
  commissionRate = 0,
  hostFee = 0,
  adFee = 0,
  promoFee = 0,
  unitCost = 0,
}) {
  const convRatio = Number(conversionRate) / 100;
  const commRatio = Number(commissionRate) / 100;

  const achievementRate =
    targetAmount > 0 ? (actualAmount / targetAmount) * 100 : 0;

  const effectiveSales = actualAmount * convRatio;
  const commissionFee = effectiveSales * commRatio;

  const operatingProfit =
    effectiveSales - commissionFee - Number(adFee) - Number(promoFee) - Number(hostFee);

  const effectiveQty = actualQty * convRatio;
  const totalProductCost = effectiveQty * Number(unitCost);

  const contributionMargin = operatingProfit - totalProductCost;

  return {
    achievementRate: Number(achievementRate.toFixed(1)),
    effectiveSales: Math.round(effectiveSales),
    effectiveQty: Number(effectiveQty.toFixed(1)),
    commissionFee: Math.round(commissionFee),
    operatingProfit: Math.round(operatingProfit),
    totalProductCost: Math.round(totalProductCost),
    contributionMargin: Math.round(contributionMargin),
  };
}

export function simulateLiveBroadcast({
  unitPrice,
  unitCost,
  expectedConvRate,
  commissionRate,
  adFee,
  hostFee,
  promoFee,
  expectedOrderQty,
  historicalRecords = [],
}) {
  const convRatio = Number(expectedConvRate) / 100;
  const commRatio = Number(commissionRate) / 100;
  const fixedCosts = Number(adFee) + Number(hostFee) + Number(promoFee);

  const unitNetContribution =
    unitPrice * convRatio * (1 - commRatio) - unitCost * convRatio;

  const bepOrderQty =
    unitNetContribution > 0 ? Math.ceil(fixedCosts / unitNetContribution) : Infinity;
  const bepOrderAmount =
    bepOrderQty !== Infinity ? bepOrderQty * unitPrice : Infinity;

  const simMetrics = calculateLiveMetrics({
    targetQty: expectedOrderQty,
    targetAmount: expectedOrderQty * unitPrice,
    actualQty: expectedOrderQty,
    actualAmount: expectedOrderQty * unitPrice,
    conversionRate: expectedConvRate,
    commissionRate,
    hostFee,
    adFee,
    promoFee,
    unitCost,
  });

  let bepProbability = null;
  let sampleCount = historicalRecords.length;

  if (sampleCount >= 2 && bepOrderQty !== Infinity) {
    const qtys = historicalRecords.map((r) => Number(r.actualQty) || 0);
    const mean = qtys.reduce((a, b) => a + b, 0) / sampleCount;
    const variance =
      qtys.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (sampleCount - 1);
    const stdDev = Math.sqrt(variance);

    if (stdDev > 0) {
      const z = (bepOrderQty - mean) / stdDev;
      bepProbability = Number(((1 - standardNormalCDF(z)) * 100).toFixed(1));
    } else {
      bepProbability = mean >= bepOrderQty ? 99.9 : 0.1;
    }
  } else if (sampleCount === 1 && bepOrderQty !== Infinity) {
    bepProbability = Number(historicalRecords[0].actualQty) >= bepOrderQty ? 80.0 : 20.0;
  }

  return {
    fixedCosts,
    unitNetContribution: Math.round(unitNetContribution),
    bepOrderQty,
    bepOrderAmount,
    simMetrics,
    bepProbability,
    sampleCount,
  };
}

function standardNormalCDF(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const prob =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - prob : prob;
}