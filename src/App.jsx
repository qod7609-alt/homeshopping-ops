import React, { useState, useEffect, useMemo } from "react";
import MasterProductTab from "./components/MasterProductTab";
import MonthlySettlementTab from "./components/MonthlySettlementTab";
import LivePerformanceTab from "./components/LivePerformanceTab";
import LiveSimulatorTab from "./components/LiveSimulatorTab";
import MonthlyScheduleTab from "./components/MonthlyScheduleTab";
import LoginScreen from "./components/LoginScreen";
import AdminAccountModal from "./components/AdminAccountModal";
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

const DEFAULT_MASTER_ACCOUNT = {
  userId: "admin@vedivero.co.kr",
  password: "admin1234!",
  name: "마스터 관리자",
};

const STORAGE_KEY = "hs_ops_platform_v2";

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        masterAccount: parsed.masterAccount || DEFAULT_MASTER_ACCOUNT,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        broadcasters: parsed.broadcasters || DEFAULT_BROADCASTERS,
        products: parsed.products || INITIAL_PRODUCTS,
        mappings: parsed.mappings || [],
        settlements: parsed.settlements || [],
        liveRecords: parsed.liveRecords || [],
        schedules: parsed.schedules || [],
      };
    }
  } catch (e) {
    console.error("로컬 저장소 로드 실패:", e);
  }
  return {
    masterAccount: DEFAULT_MASTER_ACCOUNT,
    users: [],
    broadcasters: DEFAULT_BROADCASTERS,
    products: INITIAL_PRODUCTS,
    mappings: [],
    settlements: [],
    liveRecords: [],
    schedules: [],
  };
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState("settlement");
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  const isAdmin = session?.role === "admin";

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error("로컬 저장소 저장 실패:", e);
    }
  }, [state]);

  const visibleTabs = useMemo(() => {
    const allTabs = [
      { id: "master", label: "1. 상품코드 & 기준정보", adminOnly: true },
      { id: "settlement", label: "2. 월마감 정산 & 합계", adminOnly: false },
      { id: "live", label: "3. 라이브 방송 실적", adminOnly: false },
      { id: "simulator", label: "4. 라이브 실적 추정(BEP)", adminOnly: false },
      { id: "schedule", label: "5. 홈쇼핑 먼슬리 계획표", adminOnly: false },
    ];
    return allTabs.filter((t) => !t.adminOnly || isAdmin);
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin && activeTab === "master") {
      setActiveTab("settlement");
    }
  }, [isAdmin, activeTab]);

  const handleLogin = ({ role, userId, password }) => {
    if (role === "admin") {
      if (
        userId === state.masterAccount.userId &&
        password === state.masterAccount.password
      ) {
        setSession({
          role: "admin",
          userId: state.masterAccount.userId,
          name: state.masterAccount.name || "마스터 관리자",
        });
        setActiveTab("master");
        return { ok: true };
      }
      return { ok: false, message: "마스터 관리자 아이디 또는 비밀번호가 일치하지 않습니다." };
    }

    const foundUser = state.users.find(
      (u) => u.userId === userId && u.password === password
    );
    if (!foundUser) {
      return { ok: false, message: "등록되지 않은 사용자 계정이거나 비밀번호가 틀렸습니다." };
    }
    if (foundUser.active === false) {
      return { ok: false, message: "정지된 계정입니다. 관리자에게 문의하세요." };
    }

    setSession({
      role: "user",
      userId: foundUser.userId,
      name: foundUser.name || foundUser.userId,
    });
    setActiveTab("settlement");
    return { ok: true };
  };

  const handleLogout = () => {
    setSession(null);
    setIsAccountModalOpen(false);
  };

  const handleCreateUser = ({ name, userId, password }) => {
    if (userId === state.masterAccount.userId) {
      return { ok: false, message: "마스터 계정은 1개만 존재하며 동일 아이디로 생성할 수 없습니다." };
    }
    const duplicate = state.users.some((u) => u.userId === userId);
    if (duplicate) {
      return { ok: false, message: "이미 존재하는 사용자 아이디입니다." };
    }
    const created = {
      id: `usr_${Date.now()}`,
      name,
      userId,
      password,
      active: true,
    };
    setState((prev) => ({
      ...prev,
      users: [created, ...prev.users],
    }));
    return { ok: true };
  };

  const handleDeleteUser = (userId) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId),
    }));
  };

  const handleToggleUserActive = (userId) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, active: u.active === false ? true : false } : u
      ),
    }));
  };

  const handleUpdateMasterPassword = (newPw) => {
    setState((prev) => ({
      ...prev,
      masterAccount: { ...prev.masterAccount, password: newPw },
    }));
  };

  const handleAddProduct = (newProduct) => {
    if (!isAdmin) return;
    setState((prev) => ({ ...prev, products: [newProduct, ...prev.products] }));
  };

  const handleUpdateProduct = (productId, updatedFields) => {
    if (!isAdmin) return;
    setState((prev) => {
      const target = prev.products.find((p) => p.id === productId);
      const oldCode = target?.productCode;
      const newCode = updatedFields.productCode;

      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, ...updatedFields } : p
        ),
        mappings:
          oldCode && newCode && oldCode !== newCode
            ? prev.mappings.map((m) =>
                m.mappedProductCode === oldCode
                  ? { ...m, mappedProductCode: newCode }
                  : m
              )
            : prev.mappings,
        settlements:
          oldCode && newCode && oldCode !== newCode
            ? prev.settlements.map((s) =>
                s.productCode === oldCode
                  ? {
                      ...s,
                      productCode: newCode,
                      brand: updatedFields.brand || s.brand,
                      productName: updatedFields.model || s.productName,
                      colorName: updatedFields.color || s.colorName,
                    }
                  : s
              )
            : prev.settlements,
      };
    });
  };

  const handleAddPriceRevision = (productId, revision) => {
    if (!isAdmin) return;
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
    if (!isAdmin) return;
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
  };

  const handleAddBroadcaster = (name) => {
    if (!isAdmin) return;
    setState((prev) => ({
      ...prev,
      broadcasters: [...prev.broadcasters, name],
    }));
  };

  const handleAddMapping = (mapping) => {
    if (!isAdmin) return;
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

  if (!session) {
    return <LoginScreen onLogin={handleLogin} />;
  }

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

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                isAdmin
                  ? "bg-blue-500/20 text-blue-300 border border-blue-500/40"
                  : "bg-slate-700 text-slate-200 border border-slate-600"
              }`}
            >
              {isAdmin ? "관리자 모드 (마스터)" : "사용자 모드"} · {session.name}
            </span>

            <span
              className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                isFirebaseConfigured
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              }`}
            >
              {isFirebaseConfigured ? "Firebase 연결됨" : "로컬 저장소"}
            </span>

            {isAdmin && (
              <button
                onClick={() => setIsAccountModalOpen(true)}
                className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg transition"
              >
                사용자 계정 관리
              </button>
            )}

            <button
              onClick={handleLogout}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold px-3 py-1.5 rounded-lg transition"
            >
              로그아웃
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {visibleTabs.map((t) => (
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
        {activeTab === "master" && isAdmin && (
          <MasterProductTab
            products={state.products}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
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
            isAdmin={isAdmin}
          />
        )}

        {activeTab === "simulator" && (
          <LiveSimulatorTab
            liveRecords={state.liveRecords}
            broadcasters={state.broadcasters}
            products={state.products}
            isAdmin={isAdmin}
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

      {isAdmin && (
        <AdminAccountModal
          isOpen={isAccountModalOpen}
          onClose={() => setIsAccountModalOpen(false)}
          masterAccount={state.masterAccount}
          onUpdateMasterPassword={handleUpdateMasterPassword}
          users={state.users}
          onCreateUser={handleCreateUser}
          onDeleteUser={handleDeleteUser}
          onToggleUserActive={handleToggleUserActive}
        />
      )}
    </div>
  );
}
