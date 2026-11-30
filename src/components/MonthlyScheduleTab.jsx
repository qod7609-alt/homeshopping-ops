import React, { useState, useMemo } from "react";

export default function MonthlyScheduleTab({
  schedules = [],
  onAddSchedule,
  onDeleteSchedule,
  broadcasters = [],
}) {
  const [selectedMonth, setSelectedMonth] = useState("2026-11");
  const [form, setForm] = useState({
    date: "2026-11-15",
    time: "10:25",
    broadcaster: broadcasters[0] || "CJ홈쇼핑",
    brand: "VEDI VERO",
    model: "",
    color: "",
    targetQty: 500,
    showHost: "",
  });

  const monthlyItems = useMemo(() => {
    return schedules
      .filter((item) => item.date?.startsWith(selectedMonth))
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [schedules, selectedMonth]);

  const summary = useMemo(() => {
    const modelMap = {};
    const brandCaseMap = {};
    let grandTotal = 0;

    monthlyItems.forEach((item) => {
      const qty = Number(item.targetQty) || 0;
      const brand = item.brand || "기타";
      const modelKey = `${brand}__${item.model}__${item.color || "기본"}`;

      if (!modelMap[modelKey]) {
        modelMap[modelKey] = {
          brand,
          model: item.model,
          color: item.color || "-",
          totalQty: 0,
          broadcastCount: 0,
        };
      }
      modelMap[modelKey].totalQty += qty;
      modelMap[modelKey].broadcastCount += 1;

      brandCaseMap[brand] = (brandCaseMap[brand] || 0) + qty;
      grandTotal += qty;
    });

    return {
      byModel: Object.values(modelMap).sort((a, b) => b.totalQty - a.totalQty),
      byBrandCase: Object.entries(brandCaseMap).map(([brand, qty]) => ({
        brand,
        caseQty: qty,
      })),
      grandTotal,
    };
  }, [monthlyItems]);

  const calendarDays = useMemo(() => {
    const [year, month] = selectedMonth.split("-").map(Number);
    const firstDay = new Date(year, month - 1, 1).getDay();
    const lastDate = new Date(year, month, 0).getDate();

    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let d = 1; d <= lastDate; d++) {
      const dateStr = `${selectedMonth}-${String(d).padStart(2, "0")}`;
      days.push({
        day: d,
        dateStr,
        events: monthlyItems.filter((s) => s.date === dateStr),
      });
    }
    return days;
  }, [selectedMonth, monthlyItems]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.model) return alert("방송 모델을 입력하세요.");
    onAddSchedule({ ...form, targetQty: Number(form.targetQty) });
    setForm((prev) => ({ ...prev, model: "", color: "", showHost: "" }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-slate-800">홈쇼핑 먼슬리 편성 등록</h2>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="border rounded-lg px-3 py-1.5 text-sm font-medium"
          />
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-8 gap-3">
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="border rounded-lg px-2.5 py-2 text-sm"
            required
          />
          <input
            type="time"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            className="border rounded-lg px-2.5 py-2 text-sm"
            required
          />
          <select
            value={form.broadcaster}
            onChange={(e) => setForm({ ...form, broadcaster: e.target.value })}
            className="border rounded-lg px-2.5 py-2 text-sm"
          >
            {broadcasters.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="브랜드 (예: VEDI VERO)"
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
            className="border rounded-lg px-2.5 py-2 text-sm"
            required
          />
          <input
            type="text"
            placeholder="방송 모델명"
            value={form.model}
            onChange={(e) => setForm({ ...form, model: e.target.value })}
            className="border rounded-lg px-2.5 py-2 text-sm"
            required
          />
          <input
            type="number"
            placeholder="목표수량"
            value={form.targetQty}
            onChange={(e) => setForm({ ...form, targetQty: e.target.value })}
            className="border rounded-lg px-2.5 py-2 text-sm"
            required
          />
          <input
            type="text"
            placeholder="출연 쇼호스트"
            value={form.showHost}
            onChange={(e) => setForm({ ...form, showHost: e.target.value })}
            className="border rounded-lg px-2.5 py-2 text-sm"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-4 py-2 text-sm"
          >
            + 편성 추가
          </button>
        </form>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
          {["일", "월", "화", "수", "목", "금", "토"].map((day, idx) => (
            <div
              key={day}
              className={`bg-slate-50 py-2 text-center text-xs font-bold ${
                idx === 0 ? "text-red-500" : idx === 6 ? "text-blue-500" : "text-slate-700"
              }`}
            >
              {day}
            </div>
          ))}
          {calendarDays.map((cell, idx) => (
            <div key={idx} className="bg-white min-h-[120px] p-2">
              {cell && (
                <>
                  <div className="text-xs font-semibold text-slate-500 mb-1">{cell.day}일</div>
                  <div className="space-y-1.5">
                    {cell.events.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-1.5 rounded bg-blue-50 border border-blue-100 text-[11px] leading-tight group relative"
                      >
                        <div className="font-bold text-blue-900">
                          {ev.time} [{ev.broadcaster}]
                        </div>
                        <div className="text-slate-800 font-medium">
                          {ev.brand} · {ev.model}
                        </div>
                        <div className="text-slate-600 flex justify-between mt-0.5">
                          <span>목표: {Number(ev.targetQty).toLocaleString()}장</span>
                          {ev.showHost && <span>SH: {ev.showHost}</span>}
                        </div>
                        <button
                          onClick={() => onDeleteSchedule(ev.id)}
                          className="hidden group-hover:block absolute top-1 right-1 text-red-500 font-bold"
                          title="삭제"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 mb-3">
            📦 {selectedMonth} 모델별 필요 수량 합계
          </h3>
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b bg-slate-50 text-slate-600">
                <th className="py-2 px-3">브랜드</th>
                <th className="py-2 px-3">모델명</th>
                <th className="py-2 px-3 text-right">편성 횟수</th>
                <th className="py-2 px-3 text-right">필요 수량</th>
              </tr>
            </thead>
            <tbody>
              {summary.byModel.map((row, idx) => (
                <tr key={idx} className="border-b">
                  <td className="py-2 px-3 font-medium">{row.brand}</td>
                  <td className="py-2 px-3">{row.model}</td>
                  <td className="py-2 px-3 text-right">{row.broadcastCount}회</td>
                  <td className="py-2 px-3 text-right font-bold text-blue-700">
                    {row.totalQty.toLocaleString()} EA
                  </td>
                </tr>
              ))}
              {summary.byModel.length === 0 && (
                <tr>
                  <td colSpan="4" className="py-4 text-center text-slate-400">
                    등록된 편성 일정이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-bold text-slate-800 mb-3">
            👓 {selectedMonth} 케이스 필요 수량 (브랜드별 합계)
          </h3>
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b bg-slate-50 text-slate-600">
                <th className="py-2 px-3">브랜드</th>
                <th className="py-2 px-3 text-right">케이스 총 필요 수량</th>
              </tr>
            </thead>
            <tbody>
              {summary.byBrandCase.map((row, idx) => (
                <tr key={idx} className="border-b">
                  <td className="py-2 px-3 font-bold text-slate-800">{row.brand}</td>
                  <td className="py-2 px-3 text-right font-bold text-emerald-700">
                    {row.caseQty.toLocaleString()} EA
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-100 font-bold">
                <td className="py-2.5 px-3">전체 총합계</td>
                <td className="py-2.5 px-3 text-right text-slate-900">
                  {summary.grandTotal.toLocaleString()} EA
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}