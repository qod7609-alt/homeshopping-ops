import React, { useState, useMemo } from "react";
import { calculateLiveMetrics } from "../utils/financeCalculator";

export default function LivePerformanceTab({
  liveRecords = [],
  onAddLiveRecord,
  onDeleteLiveRecord,
  broadcasters = [],
  products = [],
  isAdmin = true,
}) {
  const [form, setForm] = useState({
    broadcastDate: "2026-11-30",
    broadcastTime: "10:25 ~ 11:35",
    broadcaster: broadcasters[0] || "CJ홈쇼핑",
    contractType: "정율",
    brand: "VEDI VERO",
    productCode: products[0]?.productCode || "",
    productName: products[0]?.model || "",
    targetQty: 400,
    targetAmount: 60000000,
    actualQty: 450,
    actualAmount: 67500000,
    conversionRate: 82,
    commissionRate: 32,
    hostFee: 1500000,
    adFee: 0,
    promoFee: 500000,
  });

  const selectedProduct = useMemo(
    () => products.find((p) => p.productCode === form.productCode),
    [products, form.productCode]
  );

  const unitCost = isAdmin ? Number(selectedProduct?.costPrice) || 0 : 0;

  const livePreview = useMemo(() => {
    return calculateLiveMetrics({
      ...form,
      unitCost,
    });
  }, [form, unitCost]);

  const handleProductSelect = (code) => {
    const found = products.find((p) => p.productCode === code);
    setForm((prev) => ({
      ...prev,
      productCode: code,
      brand: found?.brand || prev.brand,
      productName: found ? `${found.model} (${found.color})` : prev.productName,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const record = {
      id: `live_${Date.now()}`,
      ...form,
      targetQty: Number(form.targetQty) || 0,
      targetAmount: Number(form.targetAmount) || 0,
      actualQty: Number(form.actualQty) || 0,
      actualAmount: Number(form.actualAmount) || 0,
      conversionRate: Number(form.conversionRate) || 0,
      commissionRate: Number(form.commissionRate) || 0,
      hostFee: Number(form.hostFee) || 0,
      adFee: Number(form.adFee) || 0,
      promoFee: Number(form.promoFee) || 0,
      unitCost: isAdmin ? unitCost : 0,
      ...livePreview,
    };
    onAddLiveRecord(record);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-800">라이브 방송 실적 입력 (독립 관리)</h2>
            <p className="text-xs text-slate-500">
              월마감 정산과 연동되지 않는 별도 라이브 실적 DB입니다. 정액/정율 유형과 전환율을 반영해 실적을 집계합니다.
            </p>
          </div>
          <div className="flex gap-2">
            {["정율", "정액"].map((type) => (
              <button
                type="button"
                key={type}
                onClick={() => setForm({ ...form, contractType: type })}
                className={`px-4 py-1.5 rounded-full text-xs font-bold border transition ${
                  form.contractType === type
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-slate-50 text-slate-600 border-slate-200"
                }`}
              >
                {type} 방송
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">방송일자</label>
              <input
                type="date"
                value={form.broadcastDate}
                onChange={(e) => setForm({ ...form, broadcastDate: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">방송시간</label>
              <input
                type="text"
                value={form.broadcastTime}
                onChange={(e) => setForm({ ...form, broadcastTime: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
                placeholder="예: 10:25 ~ 11:35"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">방송사</label>
              <select
                value={form.broadcaster}
                onChange={(e) => setForm({ ...form, broadcaster: e.target.value })}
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
              <label className="block text-xs font-semibold text-slate-600 mb-1">방송브랜드</label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">방송상품</label>
              <select
                value={form.productCode}
                onChange={(e) => handleProductSelect(e.target.value)}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
              >
                <option value="">직접 입력 / 미선택</option>
                {products.map((p) => (
                  <option key={p.id} value={p.productCode}>
                    {p.productCode} - {p.model}
                    {isAdmin ? ` (원가 ${Number(p.costPrice).toLocaleString()}원)` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">목표 수량</label>
              <input
                type="number"
                value={form.targetQty}
                onChange={(e) => setForm({ ...form, targetQty: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">목표 금액 (원)</label>
              <input
                type="number"
                value={form.targetAmount}
                onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">실적 수량</label>
              <input
                type="number"
                value={form.actualQty}
                onChange={(e) => setForm({ ...form, actualQty: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">실적 금액 (원)</label>
              <input
                type="number"
                value={form.actualAmount}
                onChange={(e) => setForm({ ...form, actualAmount: e.target.value })}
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
                value={form.conversionRate}
                onChange={(e) => setForm({ ...form, conversionRate: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">수수료율 (%)</label>
              <input
                type="number"
                step="0.1"
                value={form.commissionRate}
                onChange={(e) => setForm({ ...form, commissionRate: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">쇼호스트 출연료</label>
              <input
                type="number"
                value={form.hostFee}
                onChange={(e) => setForm({ ...form, hostFee: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                광고비 {form.contractType === "정액" ? "(정액비 포함)" : ""}
              </label>
              <input
                type="number"
                value={form.adFee}
                onChange={(e) => setForm({ ...form, adFee: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">프로모션 비용</label>
              <input
                type="number"
                value={form.promoFee}
                onChange={(e) => setForm({ ...form, promoFee: e.target.value })}
                className="w-full border rounded-lg px-2.5 py-2 text-sm"
              />
            </div>
          </div>

          <div
            className={`grid grid-cols-2 ${
              isAdmin ? "md:grid-cols-6" : "md:grid-cols-3"
            } gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200`}
          >
            <div>
              <div className="text-[11px] text-slate-500">목표 달성률</div>
              <div className="text-base font-bold text-slate-800">
                {livePreview.achievementRate}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">예상 실매출</div>
              <div className="text-base font-bold text-slate-800">
                {livePreview.effectiveSales.toLocaleString()}원
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">수수료 (실매출×율)</div>
              <div className="text-base font-bold text-amber-700">
                {livePreview.commissionFee.toLocaleString()}원
              </div>
            </div>
            {isAdmin && (
              <>
                <div>
                  <div className="text-[11px] text-slate-500">상품원가 합계</div>
                  <div className="text-base font-bold text-slate-700">
                    {livePreview.totalProductCost.toLocaleString()}원
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">영업이익</div>
                  <div
                    className={`text-base font-bold ${
                      livePreview.operatingProfit >= 0 ? "text-blue-700" : "text-red-600"
                    }`}
                  >
                    {livePreview.operatingProfit.toLocaleString()}원
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">공헌이익</div>
                  <div
                    className={`text-base font-extrabold ${
                      livePreview.contributionMargin >= 0 ? "text-emerald-700" : "text-red-600"
                    }`}
                  >
                    {livePreview.contributionMargin.toLocaleString()}원
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg text-sm"
            >
              + 라이브 실적 저장
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <h3 className="text-base font-bold text-slate-800 mb-3">
          누적 라이브 방송 실적 ({liveRecords.length}건)
        </h3>
        <table className="w-full text-xs text-left border-collapse min-w-[850px]">
          <thead>
            <tr className="border-b bg-slate-50 text-slate-600">
              <th className="py-2 px-2.5">일자/시간</th>
              <th className="py-2 px-2.5">방송사</th>
              <th className="py-2 px-2.5">유형</th>
              <th className="py-2 px-2.5">브랜드/상품</th>
              <th className="py-2 px-2.5 text-right">목표/실적(수량)</th>
              <th className="py-2 px-2.5 text-right">달성률</th>
              <th className="py-2 px-2.5 text-right">수수료</th>
              {isAdmin && (
                <>
                  <th className="py-2 px-2.5 text-right">상품원가</th>
                  <th className="py-2 px-2.5 text-right">영업이익</th>
                  <th className="py-2 px-2.5 text-right">공헌이익</th>
                </>
              )}
              <th className="py-2 px-2.5 text-center">삭제</th>
            </tr>
          </thead>
          <tbody>
            {liveRecords.map((r) => (
              <tr key={r.id} className="border-b hover:bg-slate-50">
                <td className="py-2 px-2.5 whitespace-nowrap">
                  <div className="font-semibold">{r.broadcastDate}</div>
                  <div className="text-slate-400">{r.broadcastTime}</div>
                </td>
                <td className="py-2 px-2.5 font-medium">{r.broadcaster}</td>
                <td className="py-2 px-2.5">
                  <span
                    className={`px-2 py-0.5 rounded font-semibold ${
                      r.contractType === "정액"
                        ? "bg-purple-50 text-purple-700"
                        : "bg-sky-50 text-sky-700"
                    }`}
                  >
                    {r.contractType}
                  </span>
                </td>
                <td className="py-2 px-2.5">
                  {r.brand} · {r.productCode || r.productName}
                </td>
                <td className="py-2 px-2.5 text-right">
                  {Number(r.targetQty).toLocaleString()} /{" "}
                  <strong>{Number(r.actualQty).toLocaleString()}</strong>
                </td>
                <td className="py-2 px-2.5 text-right font-semibold">{r.achievementRate}%</td>
                <td className="py-2 px-2.5 text-right">
                  {Number(r.commissionFee).toLocaleString()}원
                </td>
                {isAdmin && (
                  <>
                    <td className="py-2 px-2.5 text-right">
                      {Number(r.totalProductCost).toLocaleString()}원
                    </td>
                    <td
                      className={`py-2 px-2.5 text-right font-bold ${
                        r.operatingProfit >= 0 ? "text-blue-700" : "text-red-600"
                      }`}
                    >
                      {Number(r.operatingProfit).toLocaleString()}원
                    </td>
                    <td
                      className={`py-2 px-2.5 text-right font-extrabold ${
                        r.contributionMargin >= 0 ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {Number(r.contributionMargin).toLocaleString()}원
                    </td>
                  </>
                )}
                <td className="py-2 px-2.5 text-center">
                  <button
                    onClick={() => onDeleteLiveRecord(r.id)}
                    className="text-red-500 hover:underline font-semibold"
                  >
                    삭제
                  </button>
                </td>
              </tr>
            ))}
            {liveRecords.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? "11" : "8"} className="py-6 text-center text-slate-400">
                  아직 입력된 라이브 방송 실적이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
