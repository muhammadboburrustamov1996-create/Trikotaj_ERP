/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ERPData, OrderStatus, Material } from "../types";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Layers, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Scissors, 
  Activity 
} from "lucide-react";

interface DashboardProps {
  data: ERPData;
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ data, onNavigate }: DashboardProps) {
  // Format currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("uz-UZ").format(val) + " " + data.currencySymbol;
  };

  // Finance calculations
  const totalIncome = data.transactions
    .filter((tx) => tx.type === "Kirim")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = data.transactions
    .filter((tx) => tx.type === "Chiqim")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netProfit = totalIncome - totalExpense;

  // Active orders metrics
  const activeOrders = data.orders.filter(
    (o) => o.status !== OrderStatus.YETKAZILDI
  );

  const totalActiveItems = activeOrders.reduce((sum, o) => sum + o.totalQuantity, 0);

  // Material alerts
  const lowStockMaterials = data.materials.filter(
    (m) => m.quantity <= m.minLimit
  );

  // Status breakdown for visual grid
  const statusCounts = Object.values(OrderStatus).reduce((acc, status) => {
    acc[status] = data.orders.filter((o) => o.status === status).length;
    return acc;
  }, {} as Record<OrderStatus, number>);

  const statusPercentages = Object.values(OrderStatus).reduce((acc, status) => {
    const total = data.orders.length || 1;
    acc[status] = Math.round((statusCounts[status] / total) * 100);
    return acc;
  }, {} as Record<OrderStatus, number>);

  // Get recent transactions (last 3)
  const recentTransactions = [...data.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  // Get urgent orders (nearest deadline first, non-delivered)
  const urgentOrders = [...data.orders]
    .filter((o) => o.status !== OrderStatus.YETKAZILDI)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 3);

  return (
    <div className="space-y-6" id="dashboard-tab">
      {/* Visual Welcome Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Trikotaj ERP Boshqaruv Paneli</h1>
          <p className="text-slate-300 text-sm mt-1">
            Bugun sexda ish qizg'in. Ishlab chiqarish unumdorligi va materiallar zaxirasini real vaqtda kuzating.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => onNavigate("orders")}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 transition text-white font-medium text-sm rounded-lg flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Scissors className="w-4 h-4" /> Yangi Buyurtma
          </button>
          <button
            onClick={() => onNavigate("warehouse")}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 active:scale-95 transition text-slate-100 font-medium text-sm rounded-lg flex items-center gap-2 cursor-pointer border border-slate-600"
          >
            <Layers className="w-4 h-4" /> Ombor Balansi
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Jami Kirim (Daromad)</p>
            <p className="text-lg font-bold text-slate-950 mt-1">{formatCurrency(totalIncome)}</p>
          </div>
        </div>

        {/* Total Expense */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Jami Chiqim (Xarajatlar)</p>
            <p className="text-lg font-bold text-slate-950 mt-1">{formatCurrency(totalExpense)}</p>
          </div>
        </div>

        {/* Net Profit */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Sof Foyda</p>
            <p className={`text-lg font-bold mt-1 ${netProfit >= 0 ? 'text-slate-950' : 'text-rose-600'}`}>
              {formatCurrency(netProfit)}
            </p>
          </div>
        </div>

        {/* Active Production Quantities */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Faol Buyurtmalar soni</p>
            <p className="text-lg font-bold text-slate-950 mt-1">
              {activeOrders.length} ta <span className="text-xs text-slate-500 font-normal">({totalActiveItems} dona kiyim)</span>
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Layout (Two Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Order status, material status */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Order Status Visualization */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Layers className="w-5 h-5 text-indigo-500" />
              Ishlab chiqarish jarayonlari xaritasi
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {(Object.keys(OrderStatus) as Array<keyof typeof OrderStatus>).map((statusKey) => {
                const statusValue = OrderStatus[statusKey];
                const count = statusCounts[statusValue] || 0;
                
                // Set color maps for different statuses
                let colorClass = "bg-slate-50 text-slate-700 border-slate-200";
                let badgeClass = "bg-slate-200 text-slate-800";
                
                if (statusValue === OrderStatus.YANGI) {
                  colorClass = "bg-sky-50 text-sky-800 border-sky-100";
                  badgeClass = "bg-sky-200 text-sky-900";
                } else if (statusValue === OrderStatus.BICHUVDA) {
                  colorClass = "bg-purple-50 text-purple-800 border-purple-100";
                  badgeClass = "bg-purple-200 text-purple-900";
                } else if (statusValue === OrderStatus.TIKUVDA) {
                  colorClass = "bg-amber-50 text-amber-800 border-amber-100";
                  badgeClass = "bg-amber-200 text-amber-900";
                } else if (statusValue === OrderStatus.QADOQLASHDA) {
                  colorClass = "bg-blue-50 text-blue-800 border-blue-100";
                  badgeClass = "bg-blue-200 text-blue-900";
                } else if (statusValue === OrderStatus.TAYYOR) {
                  colorClass = "bg-emerald-50 text-emerald-800 border-emerald-100";
                  badgeClass = "bg-emerald-200 text-emerald-900";
                } else if (statusValue === OrderStatus.YETKAZILDI) {
                  colorClass = "bg-slate-100 text-slate-600 border-slate-200 opacity-60";
                  badgeClass = "bg-slate-200 text-slate-700";
                }

                return (
                  <div key={statusValue} className={`p-4 rounded-xl border flex flex-col items-center text-center justify-between gap-2 ${colorClass}`}>
                    <span className="text-xs font-semibold tracking-wide uppercase">{statusValue}</span>
                    <span className="text-2xl font-black mt-1">{count}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${badgeClass}`}>
                      {statusPercentages[statusValue]}%
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Overall pipeline progress bar */}
            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-600">
                <span>Konveyer yuklamasi</span>
                <span>
                  {data.orders.length > 0 
                    ? Math.round((data.orders.filter(o => o.status !== OrderStatus.YANGI && o.status !== OrderStatus.YETKAZILDI).length / data.orders.length) * 100) 
                    : 0}% faollikda
                </span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-purple-500" style={{ width: `${statusPercentages[OrderStatus.BICHUVDA] || 0}%` }} title="Bichuvda" />
                <div className="h-full bg-amber-500" style={{ width: `${statusPercentages[OrderStatus.TIKUVDA] || 0}%` }} title="Tikuvda" />
                <div className="h-full bg-blue-500" style={{ width: `${statusPercentages[OrderStatus.QADOQLASHDA] || 0}%` }} title="Qadoqlashda" />
                <div className="h-full bg-emerald-500" style={{ width: `${statusPercentages[OrderStatus.TAYYOR] || 0}%` }} title="Tayyor" />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-500 pt-1">
                <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-purple-500" /> Bichuvda</div>
                <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> Tikuvda</div>
                <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-blue-500" /> Qadoqlashda</div>
                <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Tayyor</div>
              </div>
            </div>
          </div>

          {/* Urgent Orders & Shipping Schedule */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-500" />
                Tezkor yetkaziladigan buyurtmalar
              </h3>
              <button 
                onClick={() => onNavigate("orders")}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Barchasini ko'rish
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {urgentOrders.length === 0 ? (
                <div className="py-4 text-center text-slate-500 text-sm">Faol buyurtmalar yo'q</div>
              ) : (
                urgentOrders.map((order) => {
                  const percentPaid = Math.round((order.paidAmount / order.totalPrice) * 100);
                  return (
                    <div key={order.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900 text-sm">{order.clientName}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            order.status === OrderStatus.YANGI ? 'bg-sky-50 text-sky-700' :
                            order.status === OrderStatus.BICHUVDA ? 'bg-purple-50 text-purple-700' :
                            order.status === OrderStatus.TIKUVDA ? 'bg-amber-50 text-amber-700' :
                            order.status === OrderStatus.QADOQLASHDA ? 'bg-blue-50 text-blue-700' :
                            'bg-emerald-50 text-emerald-700'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{order.productName} — {order.totalQuantity} dona</p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-6 text-right">
                        <div>
                          <p className="text-xs text-slate-400">Muddati</p>
                          <p className="text-xs font-bold text-slate-800">{order.deadline}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">To'lov</p>
                          <p className={`text-xs font-bold ${percentPaid === 100 ? 'text-emerald-600' : 'text-slate-700'}`}>
                            {percentPaid}% ({formatCurrency(order.paidAmount)})
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

        {/* Right column: Warehouse alerts, recent transactions */}
        <div className="space-y-6">
          
          {/* Warehouse Alerts */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              Ombor Ogohlantirishlari
            </h3>
            
            <div className="space-y-3">
              {lowStockMaterials.length === 0 ? (
                <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl flex items-center gap-3 text-xs font-medium">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  Barcha xomashyo va iplar zaxirasi yetarli darajada!
                </div>
              ) : (
                <>
                  <p className="text-xs text-slate-500 font-medium">Quyidagi materiallar kam qoldi, xarid qilish tavsiya etiladi:</p>
                  {lowStockMaterials.map((mat) => (
                    <div key={mat.id} className="p-3 bg-rose-50 rounded-xl border border-rose-100 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-900">{mat.name}</p>
                        <p className="text-[10px] text-rose-700 font-medium mt-0.5">Rang: {mat.color} | Tur: {mat.type}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-black text-rose-800">{mat.quantity} {mat.unit}</span>
                        <p className="text-[9px] text-rose-500 font-medium mt-0.5">Min: {mat.minLimit} {mat.unit}</p>
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={() => onNavigate("warehouse")}
                    className="w-full text-center py-2 border border-dashed border-slate-200 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:border-indigo-200 rounded-xl mt-2 cursor-pointer"
                  >
                    Omborga hisobot qo'shish
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Recent Cash Flow */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-indigo-500" />
                Oxirgi moliyaviy operatsiyalar
              </h3>
              <button 
                onClick={() => onNavigate("finance")}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Barchasi
              </button>
            </div>

            <div className="space-y-3">
              {recentTransactions.length === 0 ? (
                <div className="text-center py-4 text-slate-500 text-xs">Hech qanday tranzaksiya qayd etilmagan</div>
              ) : (
                recentTransactions.map((tx) => (
                  <div key={tx.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-800 truncate max-w-[150px]">{tx.description}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{tx.date} • {tx.category}</p>
                    </div>
                    <span className={`text-xs font-extrabold ${
                      tx.type === "Kirim" ? "text-emerald-600" : "text-rose-600"
                    }`}>
                      {tx.type === "Kirim" ? "+" : "-"} {formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
