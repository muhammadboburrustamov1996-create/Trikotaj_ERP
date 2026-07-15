/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ERPData, Employee, OrderStatus, WorkLog, EmployeeRole } from "../types";
import { 
  Activity, 
  Plus, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  DollarSign, 
  FileText,
  Sparkles,
  LogOut
} from "lucide-react";

interface WorkerDashboardProps {
  currentUser: Employee;
  data: ERPData;
  onUpdate: (newData: ERPData) => void;
  onLogout: () => void;
}

export default function WorkerDashboard({ currentUser, data, onUpdate, onLogout }: WorkerDashboardProps) {
  // Local worklog form state
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [operationType, setOperationType] = useState(() => {
    // Attempt to match specialty
    if (currentUser.role === EmployeeRole.TIKUVCHI) return "Tikish";
    if (currentUser.role === EmployeeRole.BICHUVCHI) return "Bichish";
    if (currentUser.role === EmployeeRole.DAZMOLCHI) return "Dazmollash";
    if (currentUser.role === EmployeeRole.QADOQLOVCHI) return "Qadoqlash";
    return "Tikish";
  });
  const [quantity, setQuantity] = useState<number>(0);
  const [logNotes, setLogNotes] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);

  // Standard rates based on operation
  const getStandardRate = (op: string) => {
    if (op === "Tikish") return 4000;
    if (op === "Bichish") return 1500;
    if (op === "Dazmollash") return 1000;
    if (op === "Qadoqlash") return 800;
    return 1000;
  };

  const ratePerPiece = getStandardRate(operationType);

  const activeOrders = data.orders.filter(o => o.status !== OrderStatus.YETKAZILDI);
  const myLogs = data.workLogs.filter(l => l.employeeId === currentUser.id);

  // Stats Calculations
  const approvedLogs = myLogs.filter(l => l.status === "Tasdiqlangan");
  const pendingLogs = myLogs.filter(l => l.status === "Kutilmoqda" || !l.status);
  
  const totalApproved = approvedLogs.reduce((sum, l) => sum + l.totalEarned, 0);
  const totalPending = pendingLogs.reduce((sum, l) => sum + l.totalEarned, 0);
  
  const myPayments = data.payments.filter(p => p.employeeId === currentUser.id);
  const totalPaid = myPayments.reduce((sum, p) => sum + p.amount, 0);
  
  const balanceDue = totalApproved - totalPaid;

  const handleSaveWorkLog = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedOrderId) {
      alert("Iltimos, buyurtmani tanlang!");
      return;
    }

    if (quantity <= 0) {
      alert("Iltimos, bajarilgan donani to'g'ri kiriting!");
      return;
    }

    const totalEarned = quantity * ratePerPiece;
    const newLog: WorkLog = {
      id: "log-" + Date.now(),
      employeeId: currentUser.id,
      orderId: selectedOrderId,
      date: new Date().toISOString().split('T')[0],
      operation: operationType as any,
      quantity,
      ratePerPiece,
      totalEarned,
      notes: logNotes || "Tizim orqali kiritildi (Ishchi)",
      status: "Kutilmoqda" // Worker entries ALWAYS require admin approval
    };

    onUpdate({
      ...data,
      workLogs: [newLog, ...data.workLogs]
    });

    // Reset and show success
    setQuantity(0);
    setLogNotes("");
    setSelectedOrderId("");
    setFormSuccess(true);
    setTimeout(() => setFormSuccess(false), 5000);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("uz-UZ").format(val) + " " + data.currencySymbol;
  };

  const getOrderName = (id: string) => {
    const ord = data.orders.find(o => o.id === id);
    return ord ? `${ord.clientName} - ${ord.productName}` : "Noma'lum buyurtma";
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto py-4">
      {/* Worker Greeting Header */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">Trikotaj Ishchi Paneli</span>
          </div>
          <h2 className="text-2xl font-black">{currentUser.fullName}</h2>
          <p className="text-xs text-slate-300">
            Lavozimingiz: <span className="font-bold text-indigo-300">{currentUser.role}</span> | Tizimga kirilgan: <span className="text-slate-400">PIN orqali</span>
          </p>
        </div>
        <button
          onClick={onLogout}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer border border-slate-700"
        >
          <LogOut className="w-4 h-4" /> Chiqish (Log out)
        </button>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Card 1: To'lanadigan qoldiq */}
        <div className="bg-emerald-600 text-white p-5 rounded-2xl shadow-xs border border-emerald-500 flex flex-col justify-between min-h-[120px]">
          <div>
            <span className="text-[10px] font-bold text-emerald-100 uppercase tracking-widest block">Sizga to'lanishi kerak qoldiq</span>
            <span className="text-2xl font-black tracking-tight block mt-1">{formatCurrency(balanceDue)}</span>
          </div>
          <span className="text-[10px] text-emerald-100 font-medium">Tasdiqlangan ish haqi hisobidan</span>
        </div>

        {/* Card 2: Tasdiqlangan */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex flex-col justify-between min-h-[120px]">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Tasdiqlangan daromad</span>
            <span className="text-xl font-extrabold text-slate-900 block mt-1">{formatCurrency(totalApproved)}</span>
          </div>
          <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Ishlar tasdiqlangan
          </span>
        </div>

        {/* Card 3: Kutilmoqda */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex flex-col justify-between min-h-[120px]">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Tasdiqlash kutilmoqda</span>
            <span className="text-xl font-extrabold text-amber-600 block mt-1">{formatCurrency(totalPending)}</span>
          </div>
          <span className="text-[10px] text-amber-500 font-bold flex items-center gap-1">
            <Clock className="w-3 h-3" /> Ko'rib chiqilmoqda
          </span>
        </div>

        {/* Card 4: Olindi */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex flex-col justify-between min-h-[120px]">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Olgan maoshlaringiz</span>
            <span className="text-xl font-extrabold text-indigo-600 block mt-1">{formatCurrency(totalPaid)}</span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Kassadan berilgan jami summa</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: New work entry form (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Plus className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-slate-900 text-sm">Kunlik bajargan ishingizni yozish</h3>
          </div>

          {formSuccess && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-medium animate-in fade-in duration-200">
              🎉 <b>Muvaffaqiyatli yuborildi!</b> Ishingiz saqlandi va rahbar tasdiqlashi uchun yuborildi.
            </div>
          )}

          <form onSubmit={handleSaveWorkLog} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Buyurtmani tanlang *</label>
              <select
                required
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
              >
                <option value="">-- Ishlagan Buyurtmani Tanlang --</option>
                {activeOrders.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.clientName} | {o.productName} ({o.totalQuantity} ta)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Amal (Operatsiya)</label>
                <select
                  value={operationType}
                  onChange={(e) => setOperationType(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl font-semibold"
                >
                  <option value="Bichish">Bichish</option>
                  <option value="Tikish">Tikish</option>
                  <option value="Dazmollash">Dazmollash</option>
                  <option value="Qadoqlash">Qadoqlash</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Dona tarifi</label>
                <div className="w-full px-3 py-2.5 text-sm border border-slate-100 bg-slate-50 text-slate-600 rounded-xl font-bold">
                  {formatCurrency(ratePerPiece)}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Bajarilgan dona soni *</label>
              <input
                type="number"
                required
                min="1"
                placeholder="Masalan: 150"
                value={quantity || ""}
                onChange={(e) => setQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl font-bold"
              />
            </div>

            {quantity > 0 && (
              <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl text-center">
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block">Kutilayotgan ish haqi</span>
                <span className="text-xl font-black text-indigo-950 block mt-0.5">{formatCurrency(quantity * ratePerPiece)}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Ish izohi (Ixtiyoriy)</label>
              <input
                type="text"
                placeholder="Masalan: Yoqalarni tikdim"
                value={logNotes}
                onChange={(e) => setLogNotes(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/10 active:scale-95 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Activity className="w-4 h-4" /> Ishni Tasdiqlashga Yuborish
            </button>
          </form>

          <p className="text-[10px] text-slate-400 text-center italic">
            ⚠️ Diqqat! Kiritilgan ishlar rahbar tomonidan tekshirilib tasdiqlangandan keyin balansingizga haqiqiy qo'shiladi. Xatoliklarni oldini olish uchun ma'lumotlarni aniq kiriting.
          </p>
        </div>

        {/* Right column: Work history list (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-500" />
              <h3 className="font-extrabold text-slate-900 text-sm">Oxirgi kiritgan ishlaringiz tarixi</h3>
            </div>
            <span className="text-xs font-medium text-slate-500">Jami: {myLogs.length} ta yozuv</span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[500px] pr-1">
            {myLogs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-12 italic">Hozircha hech qanday ish kiritmagansiz.</p>
            ) : (
              myLogs.map((log) => {
                const status = log.status || "Kutilmoqda";
                return (
                  <div key={log.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400">{log.date}</span>
                      <h4 className="font-bold text-slate-900 text-xs">{getOrderName(log.orderId)}</h4>
                      <p className="text-[11px] text-slate-600">
                        {log.operation} • <span className="font-bold text-slate-800">{log.quantity} dona</span> • <span>Haqi: {formatCurrency(log.totalEarned)}</span>
                      </p>
                      {log.notes && <p className="text-[10px] text-slate-400 italic">Izoh: "{log.notes}"</p>}
                    </div>

                    <div>
                      {status === "Tasdiqlangan" && (
                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Tasdiqlandi
                        </span>
                      )}
                      {status === "Kutilmoqda" && (
                        <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-100 rounded-full text-[10px] font-bold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 animate-pulse" /> Kutilmoqda
                        </span>
                      )}
                      {status === "Rad etilgan" && (
                        <span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-100 rounded-full text-[10px] font-bold flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> Rad etildi
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
