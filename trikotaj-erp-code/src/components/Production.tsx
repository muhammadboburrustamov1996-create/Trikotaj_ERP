/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ERPData, Order, OrderStatus, Employee, EmployeeRole, WorkLog } from "../types";
import { 
  Check, 
  Plus, 
  Trash2, 
  Activity, 
  Users, 
  ArrowRight, 
  Play, 
  CheckCircle, 
  Package, 
  Scissors, 
  Award,
  ChevronRight,
  X
} from "lucide-react";

interface ProductionProps {
  data: ERPData;
  onUpdate: (newData: ERPData) => void;
}

export default function Production({ data, onUpdate }: ProductionProps) {
  const [activeTab, setActiveTab] = useState<"pipeline" | "logs">("pipeline");
  const [isLogOpen, setIsLogOpen] = useState(false);

  // New Work log form state
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [operationType, setOperationType] = useState<"Bichish" | "Tikish" | "Dazmollash" | "Qadoqlash">("Tikish");
  const [quantity, setQuantity] = useState<number>(0);
  const [ratePerPiece, setRatePerPiece] = useState<number>(3000);
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [logNotes, setLogNotes] = useState("");

  const activeOrders = data.orders.filter(o => o.status !== OrderStatus.YETKAZILDI);
  const employees = data.employees.filter(e => e.status === "Faol");

  // Advance Order Status Helper
  const handleAdvanceStatus = (order: Order) => {
    let nextStatus: OrderStatus = order.status;
    if (order.status === OrderStatus.YANGI) nextStatus = OrderStatus.BICHUVDA;
    else if (order.status === OrderStatus.BICHUVDA) nextStatus = OrderStatus.TIKUVDA;
    else if (order.status === OrderStatus.TIKUVDA) nextStatus = OrderStatus.QADOQLASHDA;
    else if (order.status === OrderStatus.QADOQLASHDA) nextStatus = OrderStatus.TAYYOR;
    else if (order.status === OrderStatus.TAYYOR) nextStatus = OrderStatus.YETKAZILDI;

    const updatedOrders = data.orders.map((o) => {
      if (o.id === order.id) {
        return { ...o, status: nextStatus };
      }
      return o;
    });

    onUpdate({
      ...data,
      orders: updatedOrders
    });
  };

  const handleSaveWorkLog = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedOrderId || !selectedEmployeeId) {
      alert("Iltimos, buyurtma va ishchini tanlang!");
      return;
    }

    if (quantity <= 0) {
      alert("Miqdor noldan katta bo'lishi kerak!");
      return;
    }

    const totalEarned = quantity * ratePerPiece;
    const newLog: WorkLog = {
      id: "log-" + Date.now(),
      employeeId: selectedEmployeeId,
      orderId: selectedOrderId,
      date: logDate,
      operation: operationType,
      quantity,
      ratePerPiece,
      totalEarned,
      notes: logNotes
    };

    onUpdate({
      ...data,
      workLogs: [...data.workLogs, newLog]
    });

    // Reset and close modal
    setIsLogOpen(false);
    setSelectedOrderId("");
    setSelectedEmployeeId("");
    setQuantity(0);
    setLogNotes("");
  };

  const handleDeleteLog = (id: string) => {
    if (confirm("Ushbu ish hisobotini o'chirmoqchisiz? Tegishli hisoblangan ish haqi ham o'chiriladi.")) {
      onUpdate({
        ...data,
        workLogs: data.workLogs.filter(log => log.id !== id)
      });
    }
  };

  const handleApproveLog = (id: string) => {
    onUpdate({
      ...data,
      workLogs: data.workLogs.map(log => {
        if (log.id === id) {
          return { ...log, status: "Tasdiqlangan" };
        }
        return log;
      })
    });
  };

  const handleRejectLog = (id: string) => {
    onUpdate({
      ...data,
      workLogs: data.workLogs.map(log => {
        if (log.id === id) {
          return { ...log, status: "Rad etilgan" };
        }
        return log;
      })
    });
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("uz-UZ").format(val) + " " + data.currencySymbol;
  };

  // Get name helper
  const getEmployeeName = (id: string) => {
    const emp = data.employees.find(e => e.id === id);
    return emp ? emp.fullName : "Noma'lum ishchi";
  };

  const getOrderDetails = (id: string) => {
    const ord = data.orders.find(o => o.id === id);
    return ord ? `${ord.clientName} (${ord.productName})` : "Noma'lum buyurtma";
  };

  return (
    <div className="space-y-6">
      
      {/* Sub tabs inside production */}
      <div className="flex border-b border-slate-100 gap-6">
        <button
          onClick={() => setActiveTab("pipeline")}
          className={`pb-3 font-semibold text-sm transition relative cursor-pointer ${
            activeTab === "pipeline" 
              ? "text-indigo-600 border-b-2 border-indigo-600" 
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Konveyer jarayoni (Pipeline)
        </button>
        <button
          onClick={() => setActiveTab("logs")}
          className={`pb-3 font-semibold text-sm transition relative cursor-pointer ${
            activeTab === "logs" 
              ? "text-indigo-600 border-b-2 border-indigo-600" 
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Kunlik bajarilgan ishlar (Dono-bay)
        </button>
      </div>

      {activeTab === "pipeline" ? (
        /* Visual conveyor board divided into stages */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          
          {/* Column 1: Yangi / Bichuvda */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/80 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200/50">
              <span className="font-bold text-slate-800 text-xs uppercase flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                Bichuv bo'limi
              </span>
              <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full text-xs font-bold">
                {data.orders.filter(o => o.status === OrderStatus.YANGI || o.status === OrderStatus.BICHUVDA).length}
              </span>
            </div>

            <div className="space-y-3">
              {data.orders.filter(o => o.status === OrderStatus.YANGI || o.status === OrderStatus.BICHUVDA).length === 0 ? (
                <p className="text-[11px] text-slate-400 text-center py-6 italic">Buyurtmalar yo'q</p>
              ) : (
                data.orders.filter(o => o.status === OrderStatus.YANGI || o.status === OrderStatus.BICHUVDA).map(order => (
                  <div key={order.id} className="p-4 bg-white rounded-xl border border-slate-200/60 shadow-xs flex flex-col justify-between gap-3 hover:border-indigo-100 transition">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">{order.clientName}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{order.productName}</p>
                      <p className="text-[10px] text-slate-400 mt-1">Sana: {order.orderDate} | Hajm: <span className="font-bold text-slate-700">{order.totalQuantity} ta</span></p>
                    </div>
                    <button
                      onClick={() => handleAdvanceStatus(order)}
                      className="w-full py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Tikuvga o'tkazish <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Column 2: Tikuvda */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/80 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200/50">
              <span className="font-bold text-slate-800 text-xs uppercase flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Tikuv bo'limi
              </span>
              <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full text-xs font-bold">
                {data.orders.filter(o => o.status === OrderStatus.TIKUVDA).length}
              </span>
            </div>

            <div className="space-y-3">
              {data.orders.filter(o => o.status === OrderStatus.TIKUVDA).length === 0 ? (
                <p className="text-[11px] text-slate-400 text-center py-6 italic">Tikuv zalida buyurtma yo'q</p>
              ) : (
                data.orders.filter(o => o.status === OrderStatus.TIKUVDA).map(order => (
                  <div key={order.id} className="p-4 bg-white rounded-xl border border-slate-200/60 shadow-xs flex flex-col justify-between gap-3 hover:border-indigo-100 transition">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">{order.clientName}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{order.productName}</p>
                      <p className="text-[10px] text-slate-400 mt-1">Hajm: <span className="font-bold text-slate-700">{order.totalQuantity} ta</span></p>
                    </div>
                    <button
                      onClick={() => handleAdvanceStatus(order)}
                      className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Dazmol/Qadoqlashga <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Column 3: Qadoqlashda */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/80 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200/50">
              <span className="font-bold text-slate-800 text-xs uppercase flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                Dazmollash & Qadoqlash
              </span>
              <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full text-xs font-bold">
                {data.orders.filter(o => o.status === OrderStatus.QADOQLASHDA).length}
              </span>
            </div>

            <div className="space-y-3">
              {data.orders.filter(o => o.status === OrderStatus.QADOQLASHDA).length === 0 ? (
                <p className="text-[11px] text-slate-400 text-center py-6 italic">Ushbu bo'limda buyurtma yo'q</p>
              ) : (
                data.orders.filter(o => o.status === OrderStatus.QADOQLASHDA).map(order => (
                  <div key={order.id} className="p-4 bg-white rounded-xl border border-slate-200/60 shadow-xs flex flex-col justify-between gap-3 hover:border-indigo-100 transition">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">{order.clientName}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{order.productName}</p>
                      <p className="text-[10px] text-slate-400 mt-1">Hajm: <span className="font-bold text-slate-700">{order.totalQuantity} ta</span></p>
                    </div>
                    <button
                      onClick={() => handleAdvanceStatus(order)}
                      className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Tayyor omboriga o'tkazish <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Column 4: Tayyor */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/80 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200/50">
              <span className="font-bold text-slate-800 text-xs uppercase flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Tayyor Mahsulot Ombori
              </span>
              <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full text-xs font-bold">
                {data.orders.filter(o => o.status === OrderStatus.TAYYOR).length}
              </span>
            </div>

            <div className="space-y-3">
              {data.orders.filter(o => o.status === OrderStatus.TAYYOR).length === 0 ? (
                <p className="text-[11px] text-slate-400 text-center py-6 italic">Tayyor bo'lim bo'sh</p>
              ) : (
                data.orders.filter(o => o.status === OrderStatus.TAYYOR).map(order => (
                  <div key={order.id} className="p-4 bg-white rounded-xl border border-slate-200/60 shadow-xs flex flex-col justify-between gap-3 hover:border-indigo-100 transition">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">{order.clientName}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{order.productName}</p>
                      <p className="text-[10px] text-slate-400 mt-1">Muddati: {order.deadline}</p>
                    </div>
                    <button
                      onClick={() => handleAdvanceStatus(order)}
                      className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Mijozga topshirildi deb belgilash <CheckCircle className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      ) : (
        /* Work logs / Piece-rate registration history list */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Xodimlar Bajarilgan Ishlar Ro'yxati</h3>
            <button
              onClick={() => setIsLogOpen(true)}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 transition active:scale-95 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" /> Ish Hisobotini Qo'shish
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {data.workLogs.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Kunlik bajarilgan ishlar jurnali bo'sh. Xodimlar bajargan ishlarni kiritish uchun yuqoridagi tugmani bosing.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 border-b border-slate-100 uppercase">
                      <th className="py-3 px-5">Sana</th>
                      <th className="py-3 px-4">Xodim ismi</th>
                      <th className="py-3 px-4">Buyurtma (Mijoz)</th>
                      <th className="py-3 px-4">Operatsiya turi</th>
                      <th className="py-3 px-4 text-center">Miqdor (Dona)</th>
                      <th className="py-3 px-4 text-right">Tarif (Dona uchun)</th>
                      <th className="py-3 px-4 text-right">Hisoblangan Haq</th>
                      <th className="py-3 px-4 text-center">Holat</th>
                      <th className="py-3 px-5 text-right">Amal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...data.workLogs]
                      .sort((a, b) => b.date.localeCompare(a.date))
                      .map((log) => {
                        const status = log.status || "Kutilmoqda";
                        return (
                          <tr key={log.id} className="hover:bg-slate-50/40 transition">
                            <td className="py-3.5 px-5 text-xs text-slate-600 font-medium">{log.date}</td>
                            <td className="py-3.5 px-4 font-bold text-slate-900">{getEmployeeName(log.employeeId)}</td>
                            <td className="py-3.5 px-4 text-xs text-slate-600 truncate max-w-[180px]">{getOrderDetails(log.orderId)}</td>
                            <td className="py-3.5 px-4">
                              <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                log.operation === "Bichish" ? 'bg-purple-50 text-purple-700' :
                                log.operation === "Tikish" ? 'bg-amber-50 text-amber-700' :
                                log.operation === "Dazmollash" ? 'bg-blue-50 text-blue-700' :
                                'bg-emerald-50 text-emerald-700'
                              }`}>
                                {log.operation}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center font-bold text-slate-800">{log.quantity} ta</td>
                            <td className="py-3.5 px-4 text-right text-xs text-slate-500">{formatCurrency(log.ratePerPiece)}</td>
                            <td className="py-3.5 px-4 text-right font-extrabold text-slate-950">{formatCurrency(log.totalEarned)}</td>
                            <td className="py-3.5 px-4 text-center">
                              {status === "Tasdiqlangan" && (
                                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                                  ✅ Tasdiqlandi
                                </span>
                              )}
                              {status === "Kutilmoqda" && (
                                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100">
                                  ⏳ Kutilmoqda
                                </span>
                              )}
                              {status === "Rad etilgan" && (
                                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
                                  ❌ Rad etildi
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              <div className="flex items-center justify-end gap-1">
                                {status === "Kutilmoqda" && (
                                  <>
                                    <button
                                      onClick={() => handleApproveLog(log.id)}
                                      className="p-1 hover:bg-emerald-50 text-emerald-600 rounded transition cursor-pointer"
                                      title="Tasdiqlash"
                                    >
                                      <Check className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleRejectLog(log.id)}
                                      className="p-1 hover:bg-rose-50 text-rose-600 rounded transition cursor-pointer"
                                      title="Rad etish"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                                <button
                                  onClick={() => handleDeleteLog(log.id)}
                                  className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-600 rounded transition cursor-pointer"
                                  title="Hisobotni o'chirish"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Log Work Modal (Dono-bay ish kiritish) */}
      {isLogOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Bajarilgan Ish Hisobotini Qo'shish</h3>
              <button onClick={() => setIsLogOpen(false)} className="p-1 hover:bg-slate-100 rounded-full transition cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSaveWorkLog} className="p-6 space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Buyurtmani tanlang</label>
                <select
                  required
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                >
                  <option value="">-- Buyurtmani Tanlang --</option>
                  {activeOrders.map(o => (
                    <option key={o.id} value={o.id}>
                      {o.clientName} | {o.productName} ({o.totalQuantity} ta)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Xodimni tanlang</label>
                <select
                  required
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                >
                  <option value="">-- Xodimni Tanlang --</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.fullName} — ({e.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Operatsiya</label>
                  <select
                    value={operationType}
                    onChange={(e) => setOperationType(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                  >
                    <option value="Bichish">Bichish</option>
                    <option value="Tikish">Tikish</option>
                    <option value="Dazmollash">Dazmollash</option>
                    <option value="Qadoqlash">Qadoqlash</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Bajarilgan sana</label>
                  <input
                    type="date"
                    required
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Bajarilgan Miqdor</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Masalan: 50"
                    value={quantity || ""}
                    onChange={(e) => setQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tarif (Shtuchka haqi)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Masalan: 3000 UZS"
                    value={ratePerPiece || ""}
                    onChange={(e) => setRatePerPiece(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
              </div>

              {quantity > 0 && ratePerPiece > 0 && (
                <div className="p-3 bg-indigo-50/50 rounded-xl text-center border border-indigo-100">
                  <span className="text-xs font-medium text-indigo-700 block uppercase">Hisoblanayotgan ish haqi</span>
                  <span className="text-lg font-black text-indigo-950">{formatCurrency(quantity * ratePerPiece)}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Ish izohi (Ixtiyoriy)</label>
                <input
                  type="text"
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  placeholder="Masalan: Yoqalarni qo'shib tikdi, kaskad"
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLogOpen(false)}
                  className="px-3 py-2 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Saqlash
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
