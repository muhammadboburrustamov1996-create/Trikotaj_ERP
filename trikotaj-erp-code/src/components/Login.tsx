/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ERPData, Employee } from "../types";
import { Lock, User, CheckCircle, Sparkles, AlertCircle } from "lucide-react";

interface LoginProps {
  data: ERPData;
  onLoginSuccess: (user: Employee) => void;
}

export default function Login({ data, onLoginSuccess }: LoginProps) {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const activeEmployees = data.employees.filter(e => e.status === "Faol");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedEmployeeId) {
      setError("Iltimos, ismingizni tanlang!");
      return;
    }

    if (pin.length !== 4) {
      setError("PIN-kod 4 xonali son bo'lishi lozim!");
      return;
    }

    const employee = activeEmployees.find(emp => emp.id === selectedEmployeeId);
    if (!employee) {
      setError("Xodim topilmadi!");
      return;
    }

    if (employee.pin === pin) {
      // Success!
      onLoginSuccess(employee);
    } else {
      setError("⚠️ PIN-kod noto'g'ri! Iltimos, qaytadan kiriting.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans select-none" id="login-layout">
      {/* Decorative blurred backgrounds */}
      <div className="absolute w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-3xl -top-32 -left-32 pointer-events-none" />
      <div className="absolute w-[400px] h-[400px] bg-emerald-600/10 rounded-full blur-3xl -bottom-32 -right-32 pointer-events-none" />

      <div className="w-full max-w-md bg-slate-950/80 backdrop-blur-md rounded-3xl p-8 border border-slate-800 shadow-2xl relative z-10 space-y-6">
        
        {/* Logo and Greeting */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center font-black text-2xl text-white tracking-widest shadow-xl shadow-indigo-500/20 mx-auto">
            T
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Trikotaj ERP</h2>
          <p className="text-xs text-slate-400">
            Ishlab chiqarish va xodimlar hisoboti tizimi
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Employee Dropdown */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Ism-sharfingizni tanlang
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <User className="w-4 h-4" />
              </span>
              <select
                required
                value={selectedEmployeeId}
                onChange={(e) => {
                  setSelectedEmployeeId(e.target.value);
                  setError("");
                }}
                className="w-full pl-10 pr-3 py-3 text-sm bg-slate-900 border border-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-2xl text-white font-medium cursor-pointer"
              >
                <option value="" className="text-slate-500">-- Ro'yxatdan Tanlang --</option>
                {activeEmployees.map(emp => (
                  <option key={emp.id} value={emp.id} className="text-slate-900 bg-white font-medium">
                    {emp.fullName} ({emp.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* PIN Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Maxfiy PIN-kod
              </label>
              <span className="text-[10px] text-slate-500 italic">4 xonali son</span>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                maxLength={4}
                pattern="\d{4}"
                placeholder="••••"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, ""));
                  setError("");
                }}
                className="w-full pl-10 pr-3 py-3 text-center tracking-[12px] text-lg bg-slate-900 border border-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-2xl text-white font-bold"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl transition active:scale-98 shadow-lg shadow-indigo-600/10 cursor-pointer flex items-center justify-center gap-2 mt-2"
          >
            <Sparkles className="w-4 h-4 text-indigo-200 animate-pulse" /> Tizimga Kirish
          </button>
        </form>

        {/* Informative Footer */}
        <div className="pt-4 border-t border-slate-900 text-center text-[10px] text-slate-500 space-y-1">
          <p>🔒 Xavfsiz ulanish o'rnatildi.</p>
          <p>
            PIN-kodni unutgan bo'lsangiz, uni Telegram botdagi <b>👥 Xodimlar</b> menyusidan ko'rishingiz yoki rahbaringizdan so'rashingiz mumkin.
          </p>
        </div>

      </div>
    </div>
  );
}
