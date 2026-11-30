import React, { useState } from "react";

export default function AdminAccountModal({
  isOpen,
  onClose,
  masterAccount,
  onUpdateMasterPassword,
  users = [],
  onCreateUser,
  onDeleteUser,
  onToggleUserActive,
}) {
  const [newUser, setNewUser] = useState({
    name: "",
    userId: "",
    password: "",
  });
  const [newMasterPw, setNewMasterPw] = useState("");
  const [feedback, setFeedback] = useState("");

  if (!isOpen) return null;

  const handleAddUser = (e) => {
    e.preventDefault();
    setFeedback("");
    if (!newUser.userId.trim() || !newUser.password.trim()) {
      return setFeedback("사용자 아이디와 비밀번호를 모두 입력해 주세요.");
    }
    const res = onCreateUser({
      name: newUser.name.trim() || newUser.userId.trim(),
      userId: newUser.userId.trim(),
      password: newUser.password,
    });
    if (!res.ok) {
      return setFeedback(res.message);
    }
    setNewUser({ name: "", userId: "", password: "" });
    setFeedback("새 사용자 계정이 생성되었습니다.");
  };

  const handlePwChange = (e) => {
    e.preventDefault();
    if (newMasterPw.trim().length < 4) {
      return setFeedback("마스터 비밀번호는 4자 이상 입력해 주세요.");
    }
    onUpdateMasterPassword(newMasterPw.trim());
    setNewMasterPw("");
    setFeedback("마스터 관리자 비밀번호가 변경되었습니다.");
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center">
          <div>
            <h2 className="text-base font-extrabold">마스터 관리자 · 사용자 계정 관리</h2>
            <p className="text-xs text-slate-400">
              마스터 계정: <span className="text-blue-300 font-mono">{masterAccount.userId}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-lg font-bold px-2"
          >
            ×
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {feedback && (
            <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-800">
              {feedback}
            </div>
          )}

          {/* 사용자 계정 생성 */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800">1. 사용자 모드 계정 생성</h3>
            <form onSubmit={handleAddUser} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                placeholder="담당자 이름"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="사용자 아이디"
                value={newUser.userId}
                onChange={(e) => setNewUser({ ...newUser, userId: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
                required
              />
              <input
                type="password"
                placeholder="초기 비밀번호"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="border rounded-lg px-3 py-2 text-sm"
                required
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg px-3 py-2 text-sm"
              >
                + 계정 생성
              </button>
            </form>
          </div>

          {/* 생성된 사용자 목록 */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-800">
              2. 등록된 사용자 계정 ({users.length}명)
            </h3>
            <div className="border rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-50 text-slate-600 border-b">
                  <tr>
                    <th className="py-2 px-3">이름</th>
                    <th className="py-2 px-3">아이디</th>
                    <th className="py-2 px-3">비밀번호</th>
                    <th className="py-2 px-3">상태</th>
                    <th className="py-2 px-3 text-center">관리</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b last:border-b-0">
                      <td className="py-2 px-3 font-semibold">{u.name}</td>
                      <td className="py-2 px-3 font-mono text-slate-800">{u.userId}</td>
                      <td className="py-2 px-3 font-mono text-slate-500">{u.password}</td>
                      <td className="py-2 px-3">
                        <button
                          onClick={() => onToggleUserActive(u.id)}
                          className={`px-2 py-0.5 rounded font-semibold ${
                            u.active !== false
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-500 border border-slate-200"
                          }`}
                        >
                          {u.active !== false ? "활성" : "정지"}
                        </button>
                      </td>
                      <td className="py-2 px-3 text-center">
                        <button
                          onClick={() => onDeleteUser(u.id)}
                          className="text-red-600 hover:underline font-semibold"
                        >
                          삭제
                        </button>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan="5" className="py-4 text-center text-slate-400">
                        생성된 사용자 계정이 없습니다. 위에서 계정을 발급해 주세요.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 마스터 비밀번호 변경 */}
          <div className="pt-3 border-t space-y-2">
            <h3 className="text-sm font-bold text-slate-800">3. 마스터 관리자 비밀번호 변경</h3>
            <form onSubmit={handlePwChange} className="flex gap-2">
              <input
                type="password"
                placeholder="새 마스터 비밀번호 (4자 이상)"
                value={newMasterPw}
                onChange={(e) => setNewMasterPw(e.target.value)}
                className="flex-1 border rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg px-4 py-2 text-sm"
              >
                비밀번호 변경
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
