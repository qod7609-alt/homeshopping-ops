import React, { useState } from "react";
import { getEffectivePrice } from "../utils/financeCalculator";

export default function MasterProductTab({
  products = [],
  onAddProduct,
  onUpdateProduct,
  onAddPriceRevision,
  onDeleteProduct,
  broadcasters = [],
  onAddBroadcaster,
  mappings = [],
  onAddMapping,
}) {
  const [subTab, setSubTab] = useState("products");

  const [form, setForm] = useState({
    brand: "VEDI VERO",
    productCode: "",
    model: "",
    color: "",
    costPrice: "",
    initialPrice: "",
    effectiveDate: "2026-01-01",
    note: "최초가",
  });

  // 상품 기본정보 & 이력 수정 상태
  const [editTargetId, setEditTargetId] = useState(null);
  const [editForm, setEditForm] = useState({
    brand: "",
    productCode: "",
    model: "",
    color: "",
    costPrice: "",
    priceHistory: [],
  });

  // 가격조정(신규 단가 이력 추가) 상태
  const [revisionTargetId, setRevisionTargetId] = useState(null);
  const [revisionForm, setRevisionForm] = useState({
    price: "",
    effectiveDate: "2026-11-01",
    note: "가격인하 조정가",
  });

  const [newBroadcaster, setNewBroadcaster] = useState("");

  const [mapForm, setMapForm] = useState({
    broadcaster: broadcasters[0] || "CJ홈쇼핑",
    rawName: "",
    mappedProductCode: "",
  });

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!form.productCode.trim() || !form.model.trim()) {
      return alert("본사 상품코드와 모델명을 입력해 주세요.");
    }
    const isDuplicate = products.some(
      (p) => p.productCode.toLowerCase() === form.productCode.trim().toLowerCase()
    );
    if (isDuplicate) {
      return alert("이미 등록된 본사 상품코드입니다. 기존 상품의 [수정] 버튼을 이용해 주세요.");
    }

    const newProduct = {
      id: `prod_${Date.now()}`,
      brand: form.brand.trim(),
      productCode: form.productCode.trim(),
      model: form.model.trim(),
      color: form.color.trim() || "-",
      costPrice: Number(form.costPrice) || 0,
      priceHistory: [
        {
          price: Number(form.initialPrice) || 0,
          effectiveDate: form.effectiveDate || "2026-01-01",
          note: form.note || "최초가",
        },
      ],
    };
    onAddProduct(newProduct);
    setForm({
      ...form,
      productCode: "",
      model: "",
      color: "",
      costPrice: "",
      initialPrice: "",
      note: "최초가",
    });
  };

  const handleOpenEdit = (product) => {
    if (editTargetId === product.id) {
      setEditTargetId(null);
      return;
    }
    setRevisionTargetId(null);
    setEditTargetId(product.id);
    setEditForm({
      brand: product.brand || "",
      productCode: product.productCode || "",
      model: product.model || "",
      color: product.color || "",
      costPrice: product.costPrice ?? 0,
      priceHistory: (product.priceHistory || []).map((h) => ({ ...h })),
    });
  };

  const handleEditHistoryField = (index, field, value) => {
    setEditForm((prev) => ({
      ...prev,
      priceHistory: prev.priceHistory.map((item, idx) =>
        idx === index
          ? { ...item, [field]: field === "price" ? Number(value) || 0 : value }
          : item
      ),
    }));
  };

  const handleRemoveHistoryItem = (index) => {
    if (editForm.priceHistory.length <= 1) {
      return alert("최소 1개 이상의 판매가 이력은 유지되어야 합니다.");
    }
    setEditForm((prev) => ({
      ...prev,
      priceHistory: prev.priceHistory.filter((_, idx) => idx !== index),
    }));
  };

  const handleSaveEdit = (productId) => {
    if (!editForm.productCode.trim() || !editForm.model.trim()) {
      return alert("본사 상품코드와 모델명은 비워둘 수 없습니다.");
    }
    const duplicate = products.some(
      (p) =>
        p.id !== productId &&
        p.productCode.toLowerCase() === editForm.productCode.trim().toLowerCase()
    );
    if (duplicate) {
      return alert("다른 상품에 이미 사용 중인 본사 상품코드입니다.");
    }

    onUpdateProduct(productId, {
      brand: editForm.brand.trim(),
      productCode: editForm.productCode.trim(),
      model: editForm.model.trim(),
      color: editForm.color.trim() || "-",
      costPrice: Number(editForm.costPrice) || 0,
      priceHistory: editForm.priceHistory,
    });
    setEditTargetId(null);
  };

  const handleSaveRevision = (productId) => {
    if (!revisionForm.price || !revisionForm.effectiveDate) {
      return alert("조정 판매가와 적용일자를 모두 입력해 주세요.");
    }
    onAddPriceRevision(productId, {
      price: Number(revisionForm.price),
      effectiveDate: revisionForm.effectiveDate,
      note: revisionForm.note || "가격조정",
    });
    setRevisionTargetId(null);
    setRevisionForm({ price: "", effectiveDate: "2026-11-01", note: "가격인하 조정가" });
  };

  const handleAddChannel = (e) => {
    e.preventDefault();
    const trimmed = newBroadcaster.trim();
    if (!trimmed) return;
    if (broadcasters.includes(trimmed)) return alert("이미 등록된 방송사입니다.");
    onAddBroadcaster(trimmed);
    setNewBroadcaster("");
  };

  const handleCreateMapping = (e) => {
    e.preventDefault();
    if (!mapForm.rawName.trim() || !mapForm.mappedProductCode) {
      return alert("홈쇼핑 원본 상품명과 연결할 본사 상품코드를 선택해 주세요.");
    }
    onAddMapping({
      id: `map_${Date.now()}`,
      ...mapForm,
      rawName: mapForm.rawName.trim(),
    });
    setMapForm({ ...mapForm, rawName: "" });
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSubTab("products")}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
            subTab === "products"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          상품코드 & 단가 이력 ({products.length})
        </button>
        <button
          onClick={() => setSubTab("channels")}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
            subTab === "channels"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          방송사 관리 ({broadcasters.length}개 채널)
        </button>
        <button
          onClick={() => setSubTab("mappings")}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
            subTab === "mappings"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          홈쇼핑 상품명 매핑 사전 ({mappings.length})
        </button>
      </div>

      {subTab === "products" && (
        <>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-1">신규 상품코드 생성</h2>
            <p className="text-xs text-slate-500 mb-4">
              브랜드, 본사 상품코드, 모델/컬러, 원가 및 최초 판매가(적용일자)를 등록합니다. 잘못 등록한 정보는 아래 목록의 <strong>[수정]</strong> 버튼으로 바로 고칠 수 있습니다.
            </p>
            <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">브랜드</label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="예: VEDI VERO"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">본사 상품코드</label>
                <input
                  type="text"
                  value={form.productCode}
                  onChange={(e) => setForm({ ...form, productCode: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="예: VV2601-BK"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">모델명</label>
                <input
                  type="text"
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="예: VV2601"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">컬러명</label>
                <input
                  type="text"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="예: BLACK"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">상품 원가 (원)</label>
                <input
                  type="number"
                  value={form.costPrice}
                  onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="예: 28000"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">최초 판매가 (원)</label>
                <input
                  type="number"
                  value={form.initialPrice}
                  onChange={(e) => setForm({ ...form, initialPrice: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="예: 159000"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">최초가 적용일</label>
                <input
                  type="date"
                  value={form.effectiveDate}
                  onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  required
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-4 py-2 text-sm"
                >
                  + 상품코드 등록
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <h3 className="text-base font-bold text-slate-800 mb-3">등록된 상품 마스터 및 단가 이력</h3>
            <table className="w-full text-sm text-left border-collapse min-w-[960px]">
              <thead>
                <tr className="border-b bg-slate-50 text-slate-600">
                  <th className="py-2.5 px-3">브랜드</th>
                  <th className="py-2.5 px-3">본사 상품코드</th>
                  <th className="py-2.5 px-3">상품명 (모델/컬러)</th>
                  <th className="py-2.5 px-3 text-right">원가</th>
                  <th className="py-2.5 px-3 text-right">현재 적용가</th>
                  <th className="py-2.5 px-3">판매가 변동 이력 (최초가 / 조정가 / 적용일)</th>
                  <th className="py-2.5 px-3 text-center">관리</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const currentPrice = getEffectivePrice(p.priceHistory, todayStr);
                  const sortedHistory = [...(p.priceHistory || [])].sort(
                    (a, b) => new Date(a.effectiveDate) - new Date(b.effectiveDate)
                  );
                  return (
                    <React.Fragment key={p.id}>
                      <tr className="border-b hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-medium">{p.brand}</td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-blue-700">
                          {p.productCode}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-semibold text-slate-800">{p.model}</span>
                          <span className="text-slate-500 ml-1.5">/ {p.color}</span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-medium">
                          {Number(p.costPrice).toLocaleString()}원
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                          {currentPrice.toLocaleString()}원
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap gap-1.5">
                            {sortedHistory.map((h, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-700 border border-slate-200"
                              >
                                {h.effectiveDate} · <strong>{Number(h.price).toLocaleString()}원</strong>
                                {h.note ? ` (${h.note})` : ""}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className={`px-2.5 py-1 rounded border text-xs font-semibold ${
                              editTargetId === p.id
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                            }`}
                          >
                            수정
                          </button>
                          <button
                            onClick={() => {
                              setEditTargetId(null);
                              setRevisionTargetId(revisionTargetId === p.id ? null : p.id);
                            }}
                            className="px-2.5 py-1 rounded bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 text-xs font-semibold"
                          >
                            가격조정
                          </button>
                          <button
                            onClick={() => onDeleteProduct(p.id)}
                            className="px-2.5 py-1 rounded bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 text-xs font-semibold"
                          >
                            삭제
                          </button>
                        </td>
                      </tr>

                      {editTargetId === p.id && (
                        <tr className="bg-blue-50/70 border-b">
                          <td colSpan="7" className="p-4 space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-blue-900">
                                [{p.productCode}] 상품 기본정보 및 단가 이력 수정
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditTargetId(null)}
                                className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
                              >
                                닫기 ×
                              </button>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  브랜드
                                </label>
                                <input
                                  type="text"
                                  value={editForm.brand}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, brand: e.target.value })
                                  }
                                  className="w-full border rounded px-2.5 py-1.5 text-xs bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  본사 상품코드
                                </label>
                                <input
                                  type="text"
                                  value={editForm.productCode}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, productCode: e.target.value })
                                  }
                                  className="w-full border rounded px-2.5 py-1.5 text-xs font-mono bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  모델명
                                </label>
                                <input
                                  type="text"
                                  value={editForm.model}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, model: e.target.value })
                                  }
                                  className="w-full border rounded px-2.5 py-1.5 text-xs bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  컬러명
                                </label>
                                <input
                                  type="text"
                                  value={editForm.color}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, color: e.target.value })
                                  }
                                  className="w-full border rounded px-2.5 py-1.5 text-xs bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                  상품 원가 (원)
                                </label>
                                <input
                                  type="number"
                                  value={editForm.costPrice}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, costPrice: e.target.value })
                                  }
                                  className="w-full border rounded px-2.5 py-1.5 text-xs bg-white"
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5 pt-1">
                              <div className="text-[11px] font-bold text-slate-700">
                                등록된 판매가 이력 수정 (오입력 정정)
                              </div>
                              {editForm.priceHistory.map((h, idx) => (
                                <div key={idx} className="flex flex-wrap items-center gap-2">
                                  <input
                                    type="date"
                                    value={h.effectiveDate}
                                    onChange={(e) =>
                                      handleEditHistoryField(idx, "effectiveDate", e.target.value)
                                    }
                                    className="border rounded px-2 py-1 text-xs bg-white"
                                  />
                                  <input
                                    type="number"
                                    value={h.price}
                                    onChange={(e) =>
                                      handleEditHistoryField(idx, "price", e.target.value)
                                    }
                                    className="border rounded px-2 py-1 text-xs bg-white w-32"
                                    placeholder="판매가 (원)"
                                  />
                                  <input
                                    type="text"
                                    value={h.note || ""}
                                    onChange={(e) =>
                                      handleEditHistoryField(idx, "note", e.target.value)
                                    }
                                    className="border rounded px-2 py-1 text-xs bg-white w-44"
                                    placeholder="구분/사유"
                                  />
                                  {editForm.priceHistory.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveHistoryItem(idx)}
                                      className="text-red-600 hover:underline text-xs font-semibold px-1.5"
                                    >
                                      이력 삭제
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>

                            <div className="flex justify-end gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setEditTargetId(null)}
                                className="px-3 py-1.5 rounded bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                              >
                                취소
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(p.id)}
                                className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                              >
                                수정 내용 저장
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}

                      {revisionTargetId === p.id && (
                        <tr className="bg-amber-50/60 border-b">
                          <td colSpan="7" className="p-3">
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="text-xs font-bold text-amber-900">
                                [{p.productCode}] 신규 판매가 이력 추가:
                              </span>
                              <input
                                type="number"
                                placeholder="조정 판매가 (원)"
                                value={revisionForm.price}
                                onChange={(e) =>
                                  setRevisionForm({ ...revisionForm, price: e.target.value })
                                }
                                className="border rounded px-2.5 py-1.5 text-xs bg-white w-36"
                              />
                              <input
                                type="date"
                                value={revisionForm.effectiveDate}
                                onChange={(e) =>
                                  setRevisionForm({ ...revisionForm, effectiveDate: e.target.value })
                                }
                                className="border rounded px-2.5 py-1.5 text-xs bg-white"
                              />
                              <input
                                type="text"
                                placeholder="구분/사유 (예: 시즌 가격인하)"
                                value={revisionForm.note}
                                onChange={(e) =>
                                  setRevisionForm({ ...revisionForm, note: e.target.value })
                                }
                                className="border rounded px-2.5 py-1.5 text-xs bg-white w-48"
                              />
                              <button
                                onClick={() => handleSaveRevision(p.id)}
                                className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-3 py-1.5 rounded"
                              >
                                이력 저장
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
                {products.length === 0 && (
                  <tr>
                    <td colSpan="7" className="py-6 text-center text-slate-400">
                      등록된 상품코드가 없습니다. 위 폼에서 첫 상품을 등록해 보세요.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {subTab === "channels" && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm max-w-2xl">
          <h2 className="text-lg font-bold text-slate-800 mb-1">방송사 목록 및 영업 확장 추가</h2>
          <p className="text-xs text-slate-500 mb-4">
            기본 9개 홈쇼핑사 외에 영업 확장에 따라 신규 방송사를 즉시 추가할 수 있습니다.
          </p>
          <form onSubmit={handleAddChannel} className="flex gap-2 mb-5">
            <input
              type="text"
              value={newBroadcaster}
              onChange={(e) => setNewBroadcaster(e.target.value)}
              placeholder="추가할 방송사명 (예: W쇼핑, 쇼핑엔티)"
              className="flex-1 border rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-4 py-2 text-sm"
            >
              + 방송사 추가
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {broadcasters.map((b) => (
              <span
                key={b}
                className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-800 text-sm font-medium border border-slate-200"
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      )}

      {subTab === "mappings" && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800 mb-1">
              홈쇼핑 상품명 ↔ 본사 상품코드 매핑 사전
            </h2>
            <p className="text-xs text-slate-500">
              방송사별 정산 엑셀에 표기되는 상품/옵션명을 본사 전산 재입력용 상품코드와 연결해 두면 업로드 시 자동으로 변환됩니다.
            </p>
          </div>

          <form onSubmit={handleCreateMapping} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <select
              value={mapForm.broadcaster}
              onChange={(e) => setMapForm({ ...mapForm, broadcaster: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              {broadcasters.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={mapForm.rawName}
              onChange={(e) => setMapForm({ ...mapForm, rawName: e.target.value })}
              placeholder="홈쇼핑 엑셀 상품명/컬러명"
              className="border rounded-lg px-3 py-2 text-sm"
              required
            />
            <select
              value={mapForm.mappedProductCode}
              onChange={(e) => setMapForm({ ...mapForm, mappedProductCode: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm"
              required
            >
              <option value="">연결할 본사 상품코드 선택</option>
              {products.map((p) => (
                <option key={p.id} value={p.productCode}>
                  {p.productCode} ({p.brand} {p.model} / {p.color})
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg px-4 py-2 text-sm"
            >
              + 매핑 규칙 저장
            </button>
          </form>

          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b bg-slate-50 text-slate-600">
                <th className="py-2 px-3">방송사</th>
                <th className="py-2 px-3">홈쇼핑 원본 상품/옵션명</th>
                <th className="py-2 px-3">본사 상품코드</th>
              </tr>
            </thead>
            <tbody>
              {mappings.map((m) => (
                <tr key={m.id} className="border-b">
                  <td className="py-2 px-3">{m.broadcaster}</td>
                  <td className="py-2 px-3 font-medium">{m.rawName}</td>
                  <td className="py-2 px-3 font-mono font-bold text-blue-700">
                    {m.mappedProductCode}
                  </td>
                </tr>
              ))}
              {mappings.length === 0 && (
                <tr>
                  <td colSpan="3" className="py-4 text-center text-slate-400">
                    아직 등록된 매핑 규칙이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
