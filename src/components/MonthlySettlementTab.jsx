import React, { useState, useMemo } from "react";
import { readExcelFile, parseBroadcasterSettlementRows } from "../utils/parsers";

const VENDORS = ["데이메이드", "제너럴"];

export default function MonthlySettlementTab({
  settlements = [],
  onCommitSettlements,
  broadcasters = [],
  products = [],
  mappings = [],
  onSaveInlineMapping,
}) {
  const [selectedMonth, setSelectedMonth] = useState("2026-11");
  const [uploadBroadcaster, setUploadBroadcaster] = useState(broadcasters[0] || "CJ홈쇼핑");
  const [uploadVendor, setUploadVendor] = useState("데이메이드");
  const [previewRows, setPreviewRows] = useState([]);
  const [uploadError, setUploadError] = useState("");
  const [summaryMode, setSummaryMode] = useState("all");

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    try {
      const rawRows = await readExcelFile(file);
      if (!rawRows.length) {
        setUploadError("엑셀 파일에 데이터가 없습니다.");
        return;
      }
      const parsed = parseBroadcasterSettlementRows(rawRows, {
        broadcaster: uploadBroadcaster,
        vendor: uploadVendor,
        settlementMonth: selectedMonth,
        products,
        mappings,
      });
      setPreviewRows(parsed);
    } catch (err) {
      console.error(err);
      setUploadError("엑셀 파일을 읽는 중 오류가 발생했습니다. 파일 형식을 확인해 주세요.");
    }
    e.target.value = "";
  };

  const handleRowCodeChange = (tempId, newCode) => {
    const prod = products.find((p) => p.productCode === newCode);
    setPreviewRows((prev) =>
      prev.map((r) => {
        if (r.tempId !== tempId) return r;
        const updated = {
          ...r,
          productCode: newCode,
          brand: prod?.brand || r.brand,
          productName: prod?.model || r.productName,
          colorName: prod?.color || r.colorName,
          matched: Boolean(newCode),
        };
        if (newCode && r.rawProductName) {
          onSaveInlineMapping({
            broadcaster: r.broadcaster,
            rawName: r.rawProductName,
            mappedProductCode: newCode,
          });
        }
        return updated;
      })
    );
  };

  const handleConfirmUpload = () => {
    if (!previewRows.length) return;
    const cleanRows = previewRows.map(
      ({ tempId, matched, rawProductName, rawColorName, appliedUnitPrice, ...rest }) => ({
        ...rest,
        id: `stl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      })
    );
    onCommitSettlements(cleanRows);
    setPreviewRows([]);
  };

  const monthSettlements = useMemo(
    () => settlements.filter((s) => s.settlementMonth === selectedMonth),
    [settlements, selectedMonth]
  );

  const aggregatedSummary = useMemo(() => {
    const groupMap = {};

    monthSettlements.forEach((row) => {
      let key = "전체 합계";
      let label = "전체 합계";
      let subLabel = `${monthSettlements.length}건`;

      if (summaryMode === "broadcaster") {
        key = row.broadcaster || "미지정";
        label = key;
        subLabel = "방송사";
      } else if (summaryMode === "vendor") {
        key = row.vendor || "미지정";
        label = key;
        subLabel = "방송밴더사";
      }

      if (!groupMap[key]) {
        groupMap[key] = {
          key,
          label,
          subLabel,
          qty: 0,
          salesAmount: 0,
          settlementAmount: 0,
        };
      }
      groupMap[key].qty += Number(row.qty) || 0;
      groupMap[key].salesAmount += Number(row.salesAmount) || 0;
      groupMap[key].settlementAmount += Number(row.settlementAmount) || 0;
    });

    return Object.values(groupMap);
  }, [monthSettlements, summaryMode]);

  const monthTotals = useMemo(() => {
    return monthSettlements.reduce(
      (acc, cur) => {
        acc.qty += Number(cur.qty) || 0;
        acc.salesAmount += Number(cur.salesAmount) || 0;
        acc.settlementAmount += Number(cur.settlementAmount) || 0;
        return acc;
      },
      { qty: 0, salesAmount: 0, settlementAmount: 0 }
    );
  }, [monthSettlements]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-800">방송사별 월마감 정산 엑셀 업로드</h2>
            <p className="text-xs text-slate-500">
              방송사와 밴더사(데이메이드 / 제너럴)를 선택한 뒤 엑셀을 올리면 통일된 포맷으로 변환합니다.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">정산 귀속월:</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="border rounded-lg px-3 py-1.5 text-sm font-medium"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">1. 방송사 선택</label>
            <select
              value={uploadBroadcaster}
              onChange={(e) => setUploadBroadcaster(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            >
              {broadcasters.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">2. 방송 밴더사 선택</label>
            <div className="grid grid-cols-2 gap-2">
              {VENDORS.map((v) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => setUploadVendor(v)}
                  className={`py-2 px-3 rounded-lg text-sm font-bold border transition ${
                    uploadVendor === v
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              3. 정산 엑셀 파일 (.xlsx, .xls, .csv)
            </label>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              className="w-full border rounded-lg px-3 py-1.5 text-sm bg-slate-50 file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>
        </div>

        {uploadError && (
          <div className="p-3 rounded-lg bg-red-50 text-red-700 text-xs font-medium border border-red-200">
            {uploadError}
          </div>
        )}

        {previewRows.length > 0 && (
          <div className="border-t pt-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800">
                변환 미리보기 ({previewRows.length}건 · {uploadBroadcaster} / {uploadVendor})
              </h3>
              <button
                onClick={handleConfirmUpload}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2 rounded-lg text-sm"
              >
                통일 자료로 확정 저장
              </button>
            </div>
            <div className="overflow-x-auto max-h-72 overflow-y-auto border rounded-lg">
              <table className="w-full text-xs text-left border-collapse min-w-[850px]">
                <thead className="bg-slate-100 text-slate-700 sticky top-0">
                  <tr>
                    <th className="py-2 px-2.5">브랜드</th>
                    <th className="py-2 px-2.5">상품코드(본사재입력용)</th>
                    <th className="py-2 px-2.5">상품명</th>
                    <th className="py-2 px-2.5">컬러명</th>
                    <th className="py-2 px-2.5 text-right">판매수량(+,-)</th>
                    <th className="py-2 px-2.5 text-right">매출금액(+,-)</th>
                    <th className="py-2 px-2.5 text-right">정산금액(+,-)</th>
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((r) => (
                    <tr
                      key={r.tempId}
                      className={`border-b ${!r.matched ? "bg-amber-50/70" : "bg-white"}`}
                    >
                      <td className="py-2 px-2.5">{r.brand || "-"}</td>
                      <td className="py-2 px-2.5">
                        <select
                          value={r.productCode}
                          onChange={(e) => handleRowCodeChange(r.tempId, e.target.value)}
                          className={`border rounded px-2 py-1 font-mono text-xs ${
                            r.productCode
                              ? "border-blue-300 bg-blue-50/50"
                              : "border-red-400 bg-red-50"
                          }`}
                        >
                          <option value="">-- 코드 선택 --</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.productCode}>
                              {p.productCode} ({p.model})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-2.5">{r.productName}</td>
                      <td className="py-2 px-2.5">{r.colorName}</td>
                      <td className="py-2 px-2.5 text-right font-semibold">
                        {Number(r.qty).toLocaleString()}
                      </td>
                      <td className="py-2 px-2.5 text-right font-semibold">
                        {Number(r.salesAmount).toLocaleString()}원
                      </td>
                      <td className="py-2 px-2.5 text-right font-bold text-blue-700">
                        {Number(r.settlementAmount).toLocaleString()}원
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-800">{selectedMonth} 월별 실적 합계</h3>
            <p className="text-xs text-slate-500">
              전체, 방송사별, 또는 방송밴더사(데이메이드 vs 제너럴) 기준으로 실적을 집계합니다.
            </p>
          </div>
          <div className="flex gap-1.5 bg-slate-100 p-1 rounded-lg">
            {[
              { id: "all", label: "전체" },
              { id: "broadcaster", label: "방송사별" },
              { id: "vendor", label: "방송밴더사별" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSummaryMode(tab.id)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition ${
                  summaryMode === tab.id
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b bg-slate-50 text-slate-600">
                <th className="py-2.5 px-3">구분</th>
                <th className="py-2.5 px-3">분류</th>
                <th className="py-2.5 px-3 text-right">판매수량 (+,-)</th>
                <th className="py-2.5 px-3 text-right">매출금액 (+,-)</th>
                <th className="py-2.5 px-3 text-right">정산금액 (+,-)</th>
              </tr>
            </thead>
            <tbody>
              {aggregatedSummary.map((item) => (
                <tr key={item.key} className="border-b hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-bold text-slate-800">{item.label}</td>
                  <td className="py-2.5 px-3 text-xs text-slate-500">{item.subLabel}</td>
                  <td className="py-2.5 px-3 text-right font-semibold">
                    {item.qty.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold">
                    {item.salesAmount.toLocaleString()}원
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-blue-700">
                    {item.settlementAmount.toLocaleString()}원
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-100 font-bold text-slate-900">
                <td className="py-2.5 px-3" colSpan="2">
                  {selectedMonth} 총계
                </td>
                <td className="py-2.5 px-3 text-right">{monthTotals.qty.toLocaleString()}</td>
                <td className="py-2.5 px-3 text-right">
                  {monthTotals.salesAmount.toLocaleString()}원
                </td>
                <td className="py-2.5 px-3 text-right text-blue-800">
                  {monthTotals.settlementAmount.toLocaleString()}원
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="pt-2">
          <h4 className="text-sm font-bold text-slate-700 mb-2">
            통일 포맷 상세 내역 ({monthSettlements.length}건)
          </h4>
          <div className="overflow-x-auto max-h-64 overflow-y-auto border rounded-lg">
            <table className="w-full text-xs text-left border-collapse min-w-[850px]">
              <thead className="bg-slate-50 text-slate-600 sticky top-0">
                <tr>
                  <th className="py-2 px-2.5">방송사</th>
                  <th className="py-2 px-2.5">밴더</th>
                  <th className="py-2 px-2.5">브랜드</th>
                  <th className="py-2 px-2.5">상품코드</th>
                  <th className="py-2 px-2.5">상품명</th>
                  <th className="py-2 px-2.5">컬러명</th>
                  <th className="py-2 px-2.5 text-right">판매수량(+,-)</th>
                  <th className="py-2 px-2.5 text-right">매출금액(+,-)</th>
                  <th className="py-2 px-2.5 text-right">정산금액(+,-)</th>
                </tr>
              </thead>
              <tbody>
                {monthSettlements.map((row) => (
                  <tr key={row.id} className="border-b">
                    <td className="py-1.5 px-2.5">{row.broadcaster}</td>
                    <td className="py-1.5 px-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          row.vendor === "데이메이드"
                            ? "bg-indigo-50 text-indigo-700"
                            : "bg-teal-50 text-teal-700"
                        }`}
                      >
                        {row.vendor}
                      </span>
                    </td>
                    <td className="py-1.5 px-2.5">{row.brand}</td>
                    <td className="py-1.5 px-2.5 font-mono">{row.productCode || "-"}</td>
                    <td className="py-1.5 px-2.5">{row.productName}</td>
                    <td className="py-1.5 px-2.5">{row.colorName}</td>
                    <td className="py-1.5 px-2.5 text-right">{Number(row.qty).toLocaleString()}</td>
                    <td className="py-1.5 px-2.5 text-right">
                      {Number(row.salesAmount).toLocaleString()}원
                    </td>
                    <td className="py-1.5 px-2.5 text-right font-semibold">
                      {Number(row.settlementAmount).toLocaleString()}원
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}