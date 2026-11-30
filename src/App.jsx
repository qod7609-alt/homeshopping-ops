import React, { useState, useEffect } from "react";
import MasterProductTab from "./components/MasterProductTab";
import MonthlySettlementTab from "./components/MonthlySettlementTab";
import LivePerformanceTab from "./components/LivePerformanceTab";
import LiveSimulatorTab from "./components/LiveSimulatorTab";
import MonthlyScheduleTab from "./components/MonthlyScheduleTab";
import { isFirebaseConfigured } from "./firebase";

const DEFAULT_BROADCASTERS = [
  "CJ홈쇼핑",
  "롯데홈쇼핑",
  "GS홈쇼핑",
  "현대홈쇼핑",
  "NS홈쇼핑",
  "홈앤쇼핑",
  "신세계TV",
  "K쇼핑",
  "SK스토아",
];

const INITIAL_PRODUCTS = [
  {
    id: "prod_sample_1",
    brand: "VEDI VERO",
    productCode: "VV2601-BK",
    model: "VV2601",
    color: "BLACK",
    costPrice: 28000,
    priceHistory: [
      { price: 159000, effectiveDate: "2026-01-01", note: "최초가" },
      { price: 129000, effectiveDate: "2026-07-01", note: "가격인하 조정가" },
    ],
  },
];

const STORAGE_KEY = "hs_ops_platform_v1";

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error("로컬 저장소 로드 실패:", e);
  }
  return {
    broadcasters: DEFAULT_BROADCASTERS,
    products: INITIAL_PRODUCTS,
    mappings: [],
    settlements: [],
    liveRecords: [],
    schedules: [],
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState("master");
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error("로컬 저장소 저장 실패:", e);
    }
  }, [state]);

  const handleAddProduct = (newProduct) => {
    setState((prev) => ({ ...prev, products: [newProduct, ...prev.products] }));
  };

  const handleAddPriceRevision = (productId, revision) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? { ...p, priceHistory: [...(p.priceHistory || []), revision] }
          : p
      ),
    }));
  };

  const handleDeleteProduct = (productId) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
  };

  const handleAddBroadcaster = (name) => {
    setState((prev) => ({
      ...prev,
      broadcasters: [...prev.broadcasters, name],
    }));
  };

  const handleAddMapping = (mapping) => {
    setState((prev) => ({
      ...prev,
      mappings: [mapping, ...prev.mappings],
    }));
  };

  const handleSaveInlineMapping = ({ broadcaster, rawName, mappedProductCode }) => {
    setState((prev) => {
      const exists = prev.mappings.some(
        (m) => m.broadcaster === broadcaster && m.rawName === rawName
      );
      if (exists) {
        return {
          ...prev,
          mappings: prev.mappings.map((m) =>
            m.broadcaster === broadcaster && m.rawName === rawName
              ? { ...m, mappedProductCode }
              : m
          ),
        };
      }
      return {
        ...prev,
        mappings: [
          {
            id: `map_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            broadcaster,
            rawName,
            mappedProductCode,
          },
          ...prev.mappings,
        ],
      };
    });
  };

  const handleCommitSettlements = (rows) => {
    setState((prev) => ({
      ...prev,
      settlements: [...rows, ...prev.settlements],
    }));
  };

  const handleAddLiveRecord = (record) => {
    setState((prev) => ({
      ...prev,
      liveRecords: [record, ...prev.liveRecords],
    }));
  };

  const handleDeleteLiveRecord = (id) => {
    setState((prev) => ({
      ...prev,
      liveRecords: prev.liveRecords.filter((r) => r.id !== id),
    }));
  };

  const handleAddSchedule = (item) => {
    setState((prev) => ({
      ...prev,
      schedules: [...prev.schedules, { id: `sch_${Date.now()}`, ...item }],
    }));
  };

  const handleDeleteSchedule = (id) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((s) => s.id !== id),
    }));
  };

  const tabs = [
    { id: "master", label: "1. 상품코드 & 기준정보" },
    { id: "settlement", label: "2. 월마감 정산 & 합계" },
    { id: "live", label: "3. 라이브 방송 실적" },
    { id: "simulator", label: "4. 라이브 실적 추정(BEP)" },
    { id: "schedule", label: "5. 홈쇼핑 먼슬리 계획표" },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-lg font-extrabold tracking-tight">
              홈쇼핑 통합 운영·정산·시뮬레이션 시스템
            </h1>
            <p className="text-[11px] text-slate-400">
              데이메이드 / 제너럴 밴더 정산 · 라이브 손익 & 정액 BEP · 먼슬리 물량 산출
            </p>
          </div>
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
              isFirebaseConfigured
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
            }`}
          >
            {isFirebaseConfigured ? "Firebase 연결됨" : "로컬 테스트 모드 (LocalStorage)"}
          </span>
        </div>

        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition ${
                activeTab === t.id
                  ? "border-blue-400 text-white bg-slate-800/70"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === "master" && (
          <MasterProductTab
            products={state.products}
            onAddProduct={handleAddProduct}
            onAddPriceRevision={handleAddPriceRevision}
            onDeleteProduct={handleDeleteProduct}
            broadcasters={state.broadcasters}
            onAddBroadcaster={handleAddBroadcaster}
            mappings={state.mappings}
            onAddMapping={handleAddMapping}
          />
        )}

        {activeTab === "settlement" && (
          <MonthlySettlementTab
            settlements={state.settlements}
            onCommitSettlements={handleCommitSettlements}
            broadcasters={state.broadcasters}
            products={state.products}
            mappings={state.mappings}
            onSaveInlineMapping={handleSaveInlineMapping}
          />
        )}

        {activeTab === "live" && (
          <LivePerformanceTab
            liveRecords={state.liveRecords}
            onAddLiveRecord={handleAddLiveRecord}
            onDeleteLiveRecord={handleDeleteLiveRecord}
            broadcasters={state.broadcasters}
            products={state.products}
          />
        )}

        {activeTab === "simulator" && (
          <LiveSimulatorTab
            liveRecords={state.liveRecords}
            broadcasters={state.broadcasters}
            products={state.products}
          />
        )}

        {activeTab === "schedule" && (
          <MonthlyScheduleTab
            schedules={state.schedules}
            onAddSchedule={handleAddSchedule}
            onDeleteSchedule={handleDeleteSchedule}
            broadcasters={state.broadcasters}
          />
        )}
      </main>
    </div>
  );
}