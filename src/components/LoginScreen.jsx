import React, { useState } from "react";

export default function LoginScreen({ onLogin }) {
  const [roleTab, setRoleTab] = useState("user"); // "admin" | "user"
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    const result = onLogin({
      role: roleTab,
      userId: userId.trim(),
      password,
    });
    if (!result.ok) {
      setErrorMsg(result.message || "로그인에 실패했습니다.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-950 text-white px-6 py-5">
          <div className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
            VEDI VERO · HOME SHOPPING OPS
          </div>
          <h1 className="text-xl font-extrabold mt-1">
            홈쇼핑 통합 운영 시스템 로그인
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            권한에 따라 접근 가능한 메뉴 및 원가 정보가 분리됩니다.
          </p>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setRoleTab("user");
                setErrorMsg("");
              }}
              className={`py-2 rounded-lg text-sm font-bold transition ${
                roleTab === "user"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              사용자 모드
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleTab("admin");
                setErrorMsg("");
              }}
              className={`py-2 rounded-lg text-sm font-bold transition ${
                roleTab === "admin"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              관리자 모드 (마스터)
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {roleTab === "admin" ? "마스터 관리자 아이디" : "사용자 아이디"}
              </label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder={
                  roleTab === "admin"
                    ? "admin@vedivero.co.kr"
                    : "관리자가 발급한 아이디 입력"
                }
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                비밀번호
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호 입력"
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              className={`w-full py-2.5 rounded-lg text-sm font-bold text-white transition ${
                roleTab === "admin"
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-slate-900 hover:bg-slate-800"
              }`}
            >
              {roleTab === "admin" ? "관리자 모드로 로그인" : "사용자 모드로 로그인"}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
            <div>
              · <strong>관리자 모드</strong>: 단일 마스터 계정만 사용하며 상품코드 생성, 원가 조회, 사용자 계정 발급이 가능합니다.
            </div>
            <div>
              · <strong>사용자 모드</strong>: 관리자가 생성한 계정으로만 접속할 수 있으며 원가 및 코드 생성 메뉴는 차단됩니다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
