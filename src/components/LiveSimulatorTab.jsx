import React, { useState, useMemo } from "react";
import { simulateLiveBroadcast, getEffectivePrice } from "../utils/financeCalculator";

export default function LiveSimulatorTab({
  liveRecords = [],
  broadcasters = [],
  products = [],
  isAdmin = true,
}) {
  const [broadcaster, setBroadcaster] = useState(broadcasters[0] || "CJ홈쇼핑");
  const [contractType, setContractType] = useState("정액");
  const [productCode, setProductCode] = useState(products[0]?.productCode || "");
  const [unitPrice, setUnitPrice] = useState(159000);
  const [expectedConvRate, setExpectedConvRate] = useState(82);
  const [commissionRate, setCommissionRate] = useState(22);
  const [adFee, setAdFee] = useState(12000000);
  const [hostFee, setHostFee] = useState(1500000);
  const [promoFee, setPromoFee] = useState(500000);
  const [expectedOrderQty, setExpectedOrderQty] = useState(550);
  const [onlySameBroadcaster, setOnlySameBroadcaster] = useState(true);

  const selectedProduct = useMemo(
    () => products.find((p) => p.productCode === productCode),
    [products, productCode]
  );

  const unitCost = isAdmin ? Number(selectedProduct?.costPrice) || 28000 : 0;

  const { historyPool, learnedAvgQty } = useMemo(() => {
    const pool = onlySameBroadcaster
      ? liveRecords.filter((r) => r.broadcaster === broadcaster)
      : liveRecords;
    const avg =
      pool.length > 0
        ? Math.round(pool.reduce((acc, r) => acc + (Number(r.actualQty) || 0), 0) / pool.length)
        : null;
    return { historyPool: pool, learnedAvgQty: avg };
  }, [liveRecords, broadcaster, onlySameBroadcaster]);

  const handleProductChange = (code) => {
    setProductCode(code);
    const prod = products.find((p) => p.productCode === code);
    if (prod) {
      const latestPrice = getEffectivePrice(prod.priceHistory, "2026-11-30");
      if (latestPrice > 0) setUnitPrice(latestPrice);
    }
  };

  const applyLearnedQty = () => {
    if (learnedAvgQty) setExpectedOrderQty(learnedAvgQty);
  };

  const simResult = useMemo(() => {
    return simulateLiveBroadcast({
      unitPrice: Number(unitPrice) || 0,
      unitCost,
      expectedConvRate: Number(expectedConvRate) || 0,
      commissionRate: Number(commissionRate) || 0,
      adFee: Number(adFee) || 0,
      hostFee: Number(hostFee) || 0,
      promoFee: Number(promoFee) || 0,
      expectedOrderQty: Number(expectedOrderQty) || 0,
      historicalRecords: historyPool,
    });
  }, [
    unitPrice,
    unitCost,
    expectedConvRate,
    commissionRate,
    adFee,
    hostFee,
    promoFee,
    expectedOrderQty,
    historyPool,
  ]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              라이브 실적 추정 & 정액 방송 BEP 시뮬레이터
            </h2>
            <p className="text-xs text-slate-500">
              과거 라이브 실적을 기반으로 다음 방송의 예상 매출과 정액 방송 손익분기점(BEP) 달성 확률을 계산합니다.
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border">
            <input
              type="checkbox"
              checked={onlySameBroadcaster}
              onChange={(e) => setOnlySameBroadcaster(e.target.checked)}
            />
            선택 방송사({broadcaster}) 과거 이력만 학습
          </label>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">방송사</label>
            <select
              value={broadcaster}
              onChange={(e) => setBroadcaster(e.target.value)}
              className="w-full border rounded-lg px-2.5 py-2 text-sm"
            >
              {broadcasters.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">방송 유형</label>
            <select
              value={contractType}
              onChange={(e) => setContractType(e.target.value)}
              className="w-full border rounded-lg px-2.5 py-2 text-sm"
            >
              <option value="정액">정액 (고정 광고비 + 낮은 수수료)</option>
              <option value="정율">정율 (수수료율 중심)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">대상 상품</label>
            <select
              value={productCode}
              onChange={(e) => handleProductChange(e.target.value)}
              className="w-full border rounded-lg px-2.5 py-2 text-sm"
            >
              <option value="">상품 선택 / 직접 입력</option>
              {products.map((p) => (
                <option key={p.id} value={p.productCode}>
                  {p.productCode} - {p.model}
                  {isAdmin ? ` (원가 ${Number(p.costPrice).toLocaleString()}원)` : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">판매단가 (원)</label>
            <input
              type="number"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              className="w-full border rounded-lg px-2.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">예상 전환율 (%)</label>
            <input
              type="number"
              step="0.1"
              value={expectedConvRate}
              onChange={(e) => setExpectedConvRate(e.target.value)}
              className="w-full border rounded-lg px-2.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">수수료율 (%)</label>
            <input
              type="number"
              step="0.1"
              value={commissionRate}
              onChange={(e) => setCommissionRate(e.target.value)}
              className="w-full border rounded-lg px-2.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">광고료 / 정액비</label>
            <input
              type="number"
              value={adFee}
              onChange={(e) => setAdFee(e.target.value)}
              className="w-full border rounded-lg px-2.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">쇼호스트 비용</label>
            <input
              type="number"
              value={hostFee}
              onChange={(e) => setHostFee(e.target.value)}
              className="w-full border rounded-lg px-2.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">프로모션 비용</label>
            <input
              type="number"
              value={promoFee}
              onChange={(e) => setPromoFee(e.target.value)}
              className="w-full border rounded-lg px-2.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3 bg-blue-50/60 p-4 rounded-xl border border-blue-100">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold text-blue-900 mb-1">
              시뮬레이션 예상 주문 수량 (장)
            </label>
            <input
              type="number"
              value={expectedOrderQty}
              onChange={(e) => setExpectedOrderQty(e.target.value)}
              className="w-full border border-blue-200 bg-white rounded-lg px-3 py-2 text-sm font-bold"
            />
          </div>
          {learnedAvgQty !== null && (
            <button
              type="button"
              onClick={applyLearnedQty}
              className="px-3.5 py-2 rounded-lg bg-white text-blue-700 border border-blue-200 hover:bg-blue-100 text-xs font-bold"
            >
              과거 평균 실적({learnedAvgQty.toLocaleString()}장) 적용 ({historyPool.length}건 학습)
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60">
            <div className="text-xs font-bold text-amber-900">손익분기점(BEP) 필요 수량</div>
            <div className="text-2xl font-extrabold text-amber-800 mt-1">
              {simResult.bepOrderQty === Infinity
                ? "달성 불가"
                : `${simResult.bepOrderQty.toLocaleString()} 장`}
            </div>
            <div className="text-xs text-amber-700 mt-1">
              고정비 합계: {simResult.fixedCosts.toLocaleString()}원
            </div>
          </div>

          <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/60">
            <div className="text-xs font-bold text-indigo-900">손익분기점(BEP) 필요 주문 매출</div>
            <div className="text-2xl font-extrabold text-indigo-800 mt-1">
              {simResult.bepOrderAmount === Infinity
                ? "-"
                : `${simResult.bepOrderAmount.toLocaleString()} 원`}
            </div>
            {isAdmin && (
              <div className="text-xs text-indigo-700 mt-1">
                1장 주문당 순공헌이익: {simResult.unitNetContribution.toLocaleString()}원
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60">
            <div className="text-xs font-bold text-emerald-900">
              과거 데이터 기반 BEP 달성 확률
            </div>
            <div className="text-2xl font-extrabold text-emerald-800 mt-1">
              {simResult.bepProbability !== null ? `${simResult.bepProbability}%` : "데이터 부족"}
            </div>
            <div className="text-xs text-emerald-700 mt-1">
              {simResult.sampleCount >= 2
                ? `학습 표본 ${simResult.sampleCount}회 방송 기준 통계 산출`
                : "라이브 실적 탭에 2회 이상 실적을 입력하면 확률이 계산됩니다."}
            </div>
          </div>
        </div>

        <div
          className={`grid grid-cols-2 ${
            isAdmin ? "md:grid-cols-4" : "md:grid-cols-2"
          } gap-3 pt-2`}
        >
          <div className="p-3 rounded-lg border bg-slate-50">
            <div className="text-[11px] text-slate-500">예상 실매출</div>
            <div className="text-base font-bold text-slate-900">
              {simResult.simMetrics.effectiveSales.toLocaleString()}원
            </div>
          </div>
          <div className="p-3 rounded-lg border bg-slate-50">
            <div className="text-[11px] text-slate-500">예상 수수료</div>
            <div className="text-base font-bold text-amber-700">
              {simResult.simMetrics.commissionFee.toLocaleString()}원
            </div>
          </div>
          {isAdmin && (
            <>
              <div className="p-3 rounded-lg border bg-slate-50">
                <div className="text-[11px] text-slate-500">예상 영업이익</div>
                <div
                  className={`text-base font-bold ${
                    simResult.simMetrics.operatingProfit >= 0 ? "text-blue-700" : "text-red-600"
                  }`}
                >
                  {simResult.simMetrics.operatingProfit.toLocaleString()}원
                </div>
              </div>
              <div className="p-3 rounded-lg border bg-slate-50">
                <div className="text-[11px] text-slate-500">예상 공헌이익</div>
                <div
                  className={`text-base font-extrabold ${
                    simResult.simMetrics.contributionMargin >= 0 ? "text-emerald-700" : "text-red-600"
                  }`}
                >
                  {simResult.simMetrics.contributionMargin.toLocaleString()}원
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
