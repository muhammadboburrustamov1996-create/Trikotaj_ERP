/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ERPData, Transaction, TransactionType, TransactionCategory } from "../types";
import { 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  X, 
  Check, 
  Search, 
  FileText, 
  PieChart 
} from "lucide-react";

interface FinanceProps {
  data: ERPData;
  onUpdate: (newData: ERPData) => void;
}

export default function Finance({ data, onUpdate }: FinanceProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // New transaction form state
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [type, setType] = useState<TransactionType>(TransactionType.CHIQIM);
  const [category, setCategory] = useState<TransactionCategory>(TransactionCategory.BOSHQA);
  const [amount, setAmount] = useState<number>(0);
  const [description, setDescription] = useState("");

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("uz-UZ").format(val) + " " + data.currencySymbol;
  };

  // Financial calculations
  const totalIncome = data.transactions
    .filter((tx) => tx.type === TransactionType.KIRIM)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = data.transactions
    .filter((tx) => tx.type === TransactionType.CHIQIM)
    .reduce((sum, tx) => sum + tx.amount, 0);

  const netProfit = totalIncome - totalExpense;

  // Filtered transactions
  const filteredTransactions = data.transactions.filter((tx) => {
    const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tx.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "All" || tx.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();

    if (amount <= 0) {
      alert("Tranzaksiya summasi noldan katta bo'lishi kerak!");
      return;
    }

    const newTx: Transaction = {
      id: "tx-" + Date.now(),
      date,
      type,
      category,
      amount,
      description
    };

    onUpdate({
      ...data,
      transactions: [...data.transactions, newTx]
    });

    setIsFormOpen(false);
    // Reset form
    setAmount(0);
    setDescription("");
  };

  const handleDeleteTransaction = (id: string) => {
    if (confirm("Ushbu kassa operatsiyasini o'chirmoqchisiz?")) {
      onUpdate({
        ...data,
        transactions: data.transactions.filter((tx) => tx.id !== id)
      });
    }
  };

  // Group expenses by category for mini visual charts
  const categoryExpenses = data.transactions
    .filter(tx => tx.type === TransactionType.CHIQIM)
    .reduce((acc, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    }, {} as Record<TransactionCategory, number>);

  return (
    <div className="space-y-6">
      
      {/* Finance KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Income */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Jami tushum (Kirim)</p>
            <p className="text-2xl font-black text-slate-950 mt-1">{formatCurrency(totalIncome)}</p>
            <span className="text-[10px] text-emerald-600 font-bold mt-1.5 inline-block">Buyurtmalar to'lovlari hisobidan</span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Total Expense */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Jami xarajat (Chiqim)</p>
            <p className="text-2xl font-black text-slate-950 mt-1">{formatCurrency(totalExpense)}</p>
            <span className="text-[10px] text-rose-600 font-bold mt-1.5 inline-block">Maosh, material va boshqa to'lovlar</span>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <TrendingDown className="w-6 h-6" />
          </div>
        </div>

        {/* Net Cash Balance */}
        <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Sof kassa qoldig'i</p>
            <p className={`text-2xl font-black mt-1 ${netProfit >= 0 ? 'text-slate-950' : 'text-rose-600'}`}>
              {formatCurrency(netProfit)}
            </p>
            <span className="text-[10px] text-indigo-600 font-bold mt-1.5 inline-block">Mavjud naqd va bank aylanmalari</span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid: Ledger + Category breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Ledger - List of Transactions (Takes 2 columns) */}
        <div className="lg:col-span-2 space-y-4">
          
          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Xarajatlar, kassa qaydlari bo'yicha qidirish..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl transition"
              />
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1.5">
              {["All", TransactionType.KIRIM, TransactionType.CHIQIM].map((typeVal) => (
                <button
                  key={typeVal}
                  onClick={() => setTypeFilter(typeVal)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                    typeFilter === typeVal
                      ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {typeVal === "All" ? "Barchasi" : typeVal}
                </button>
              ))}

              <button
                onClick={() => setIsFormOpen(true)}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 transition active:scale-95 text-white font-semibold text-xs rounded-lg flex items-center gap-1 cursor-pointer shadow-sm ml-2"
              >
                <Plus className="w-4 h-4" /> Kassa kiritish
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {filteredTransactions.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Hech qanday moliyaviy tranzaksiya topilmadi.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 border-b border-slate-100 uppercase">
                      <th className="py-3 px-5">Sana</th>
                      <th className="py-3 px-4">Kategoriya</th>
                      <th className="py-3 px-4">Tafsilot (Izoh)</th>
                      <th className="py-3 px-4 text-right">Summa</th>
                      <th className="py-3 px-5 text-right">Amal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...filteredTransactions]
                      .sort((a, b) => b.date.localeCompare(a.date))
                      .map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50/40 transition">
                          <td className="py-3.5 px-5 text-xs text-slate-600">{tx.date}</td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md ${
                              tx.type === "Kirim" ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"
                            }`}>
                              {tx.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-semibold text-slate-800 truncate max-w-[240px]" title={tx.description}>
                            {tx.description}
                          </td>
                          <td className={`py-3.5 px-4 text-right font-black ${
                            tx.type === "Kirim" ? "text-emerald-600" : "text-rose-600"
                          }`}>
                            {tx.type === "Kirim" ? "+" : "-"} {formatCurrency(tx.amount)}
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              onClick={() => handleDeleteTransaction(tx.id)}
                              className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-600 rounded transition cursor-pointer"
                              title="O'chirish"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

        {/* Expenses Category breakdown (1 column) */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit space-y-4">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
            <PieChart className="w-5 h-5 text-indigo-500" /> Xarajatlar tahlili
          </h3>
          <p className="text-xs text-slate-500">Tizim bo'yicha qayd etilgan jami xarajatlarning turlari bo'yicha sarflanish nisbati:</p>

          <div className="space-y-4 pt-2">
            {Object.keys(categoryExpenses).length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-6">Xarajatlar hali qayd etilmagan</p>
            ) : (
              (Object.keys(categoryExpenses) as Array<keyof typeof categoryExpenses>).map((cat) => {
                const amount = categoryExpenses[cat] || 0;
                const percentage = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <span>{cat}</span>
                      <span className="font-bold text-slate-900">{formatCurrency(amount)} ({percentage}%)</span>
                    </div>
                    {/* Visual bar */}
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-rose-500 rounded-full" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Manual Transaction Input Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1">
                Kassa operatsiyasini kiritish
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 hover:bg-slate-100 rounded-full transition cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="p-6 space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Amaliyot turi</label>
                  <select
                    value={type}
                    onChange={(e) => {
                      const newType = e.target.value as TransactionType;
                      setType(newType);
                      // Set logical default categories based on type
                      if (newType === TransactionType.KIRIM) {
                        setCategory(TransactionCategory.BUYURTMA_TOLOVI);
                      } else {
                        setCategory(TransactionCategory.KOMUNAL_TOLOVLAR);
                      }
                    }}
                    className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                  >
                    <option value={TransactionType.CHIQIM}>Chiqim (Expense)</option>
                    <option value={TransactionType.KIRIM}>Kirim (Income)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Operatsiya sanasi</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Kategoriya</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                  >
                    {type === TransactionType.KIRIM ? (
                      <>
                        <option value={TransactionCategory.BUYURTMA_TOLOVI}>Buyurtma To'lovi</option>
                        <option value={TransactionCategory.BOSHQA}>Boshqa Kirimlar</option>
                      </>
                    ) : (
                      <>
                        <option value={TransactionCategory.KOMUNAL_TOLOVLAR}>Komunal To'lovlar</option>
                        <option value={TransactionCategory.ARENDA}>Sex Arendasi</option>
                        <option value={TransactionCategory.XOMASHYO_XARIDI}>Xomashyo Xaridi</option>
                        <option value={TransactionCategory.ISHCHILAR_MAOSHI}>Ishchilar Maoshi</option>
                        <option value={TransactionCategory.USKUNALAR}>Uskunalar / Remont</option>
                        <option value={TransactionCategory.BOSHQA}>Boshqa Chiqimlar</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tranzaksiya Summasi ({data.currencySymbol})</label>
                  <input
                    type="number"
                    required
                    min="100"
                    placeholder="Masalan: 500000"
                    value={amount || ""}
                    onChange={(e) => setAmount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Amaliyot tavsifi (Izoh)</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Masalan: Tikuv mashinalarini moylash uchun moy sotib olindi, arenda iyul..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-3 py-2 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer hover:bg-slate-50"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  <Check className="w-4 h-4" /> Kassa kiriting
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
