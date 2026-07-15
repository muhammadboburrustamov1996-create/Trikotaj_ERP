/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ERPData, Employee, EmployeeRole, EmployeePayment, TransactionType, TransactionCategory } from "../types";
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Coins, 
  X, 
  Check, 
  Phone, 
  Calendar, 
  Briefcase, 
  Users, 
  TrendingUp, 
  CreditCard 
} from "lucide-react";

interface EmployeesProps {
  data: ERPData;
  onUpdate: (newData: ERPData) => void;
}

export default function Employees({ data, onUpdate }: EmployeesProps) {
  const [activeTab, setActiveTab] = useState<"list" | "payroll">("list");
  
  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<EmployeeRole>(EmployeeRole.TIKUVCHI);
  const [phone, setPhone] = useState("");
  const [hireDate, setHireDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<"Faol" | "Noactive">("Faol");

  // Payment states
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<"Naqd" | "Karta" | "Bank">("Naqd");
  const [paymentNotes, setPaymentNotes] = useState("");

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("uz-UZ").format(val) + " " + data.currencySymbol;
  };

  const handleOpenNewForm = () => {
    setEditingId(null);
    setFullName("");
    setRole(EmployeeRole.TIKUVCHI);
    setPhone("");
    setHireDate(new Date().toISOString().split('T')[0]);
    setStatus("Faol");
    setIsFormOpen(true);
  };

  const handleEditClick = (emp: Employee) => {
    setEditingId(emp.id);
    setFullName(emp.fullName);
    setRole(emp.role);
    setPhone(emp.phone);
    setHireDate(emp.hireDate);
    setStatus(emp.status);
    setIsFormOpen(true);
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      const updatedEmployees = data.employees.map((emp) => {
        if (emp.id === editingId) {
          return { ...emp, fullName, role, phone, hireDate, status };
        }
        return emp;
      });
      onUpdate({ ...data, employees: updatedEmployees });
    } else {
      const newId = "emp-" + Date.now();
      const newEmployee: Employee = {
        id: newId,
        fullName,
        role,
        phone,
        hireDate,
        status
      };
      onUpdate({ ...data, employees: [...data.employees, newEmployee] });
    }

    setIsFormOpen(false);
  };

  const handleDeleteEmployee = (id: string, name: string) => {
    if (confirm(`Haqiqatdan ham "${name}" xodimini o'chirmoqchisiz?`)) {
      onUpdate({
        ...data,
        employees: data.employees.filter((e) => e.id !== id),
        // Clean up associated logs or payments? Usually we keep them for data consistency but filter out of active lists
      });
    }
  };

  // Payroll calculation
  const getEmployeeStats = (empId: string) => {
    // Total earned from workLogs
    const totalEarned = data.workLogs
      .filter((log) => log.employeeId === empId)
      .reduce((sum, log) => sum + log.totalEarned, 0);

    // Total paid from payments
    const totalPaid = data.payments
      .filter((pay) => pay.employeeId === empId)
      .reduce((sum, pay) => sum + pay.amount, 0);

    const balance = totalEarned - totalPaid;

    return { totalEarned, totalPaid, balance };
  };

  const handleOpenPayment = (emp: Employee, balance: number) => {
    setSelectedEmployee(emp);
    setPaymentAmount(balance > 0 ? balance : 0);
    setPaymentNotes("Ish haqi to'lovi");
    setIsPaymentOpen(true);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    if (paymentAmount <= 0) {
      alert("To'lov summasi noldan katta bo'lishi kerak!");
      return;
    }

    const payId = "pay-" + Date.now();
    const newPayment: EmployeePayment = {
      id: payId,
      employeeId: selectedEmployee.id,
      date: new Date().toISOString().split('T')[0],
      amount: paymentAmount,
      paymentMethod,
      notes: paymentNotes
    };

    // Add general Transaction for Cashbook (Chiqim)
    const newTx = {
      id: "tx-" + Date.now(),
      date: new Date().toISOString().split('T')[0],
      type: TransactionType.CHIQIM,
      category: TransactionCategory.ISHCHILAR_MAOSHI,
      amount: paymentAmount,
      description: `${selectedEmployee.fullName} (${selectedEmployee.role}) uchun maosh to'landi. Tur: ${paymentMethod}. Izoh: ${paymentNotes}`,
      referenceId: payId
    };

    onUpdate({
      ...data,
      payments: [...data.payments, newPayment],
      transactions: [...data.transactions, newTx]
    });

    setIsPaymentOpen(false);
    setSelectedEmployee(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Sub tabs */}
      <div className="flex border-b border-slate-100 gap-6">
        <button
          onClick={() => setActiveTab("list")}
          className={`pb-3 font-semibold text-sm transition relative cursor-pointer ${
            activeTab === "list" 
              ? "text-indigo-600 border-b-2 border-indigo-600" 
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Xodimlar Ro'yxati ({data.employees.length} kishi)
        </button>
        <button
          onClick={() => setActiveTab("payroll")}
          className={`pb-3 font-semibold text-sm transition relative cursor-pointer ${
            activeTab === "payroll" 
              ? "text-indigo-600 border-b-2 border-indigo-600" 
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          Maosh va Hisob-kitob (Payroll)
        </button>
      </div>

      {activeTab === "list" ? (
        /* Employee cards & list */
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-900 text-sm">Sex Xodimlari va Lavozimlari</h3>
            <button
              onClick={handleOpenNewForm}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 transition active:scale-95 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" /> Yangi Xodim
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.employees.map((emp) => (
              <div key={emp.id} className="p-5 rounded-2xl bg-white border border-slate-100 shadow-xs flex flex-col justify-between gap-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{emp.fullName}</h4>
                    <p className="text-xs text-indigo-600 font-semibold mt-0.5">{emp.role}</p>
                  </div>
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                    emp.status === "Faol" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-slate-100 text-slate-500"
                  }`}>
                    {emp.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 border-t border-slate-50 pt-3">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{emp.phone || "Telefon kiritilmagan"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Ishga kirgan sana: {emp.hireDate}</span>
                  </div>
                </div>

                <div className="flex justify-end gap-1.5 pt-1 border-t border-slate-50">
                  <button
                    onClick={() => handleEditClick(emp)}
                    className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition cursor-pointer"
                    title="Tahrirlash"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteEmployee(emp.id, emp.fullName)}
                    className="p-1.5 text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                    title="O'chirish"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Payroll calculations matrix */
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 border-b border-slate-100 uppercase">
                  <th className="py-4 px-5">Xodim va Lavozimi</th>
                  <th className="py-4 px-4 text-right">Jami Hisoblangan (Dono-bay)</th>
                  <th className="py-4 px-4 text-right">Jami To'langan</th>
                  <th className="py-4 px-4 text-right">Qoldiq (Qarz haq)</th>
                  <th className="py-4 px-5 text-right">Harakat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.employees
                  .filter(e => e.status === "Faol")
                  .map((emp) => {
                    const { totalEarned, totalPaid, balance } = getEmployeeStats(emp.id);
                    return (
                      <tr key={emp.id} className="hover:bg-slate-50/50 transition">
                        <td className="py-4 px-5">
                          <div className="font-bold text-slate-900">{emp.fullName}</div>
                          <div className="text-xs text-indigo-600 font-semibold mt-0.5">{emp.role}</div>
                        </td>
                        <td className="py-4 px-4 text-right font-semibold text-slate-800">
                          {formatCurrency(totalEarned)}
                        </td>
                        <td className="py-4 px-4 text-right font-semibold text-emerald-600">
                          {formatCurrency(totalPaid)}
                        </td>
                        <td className={`py-4 px-4 text-right font-black ${balance > 0 ? "text-rose-600" : "text-slate-900"}`}>
                          {formatCurrency(balance)}
                        </td>
                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={() => handleOpenPayment(emp, balance)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
                          >
                            <Coins className="w-3.5 h-3.5" /> Maosh to'lash
                          </button>
                        </td>
                      </tr>
                    );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Employee Entry/Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? "Xodim Ma'lumotini Tahrirlash" : "Yangi Xodim Qo'shish"}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 hover:bg-slate-100 rounded-full transition cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">F.I.SH. (To'liq ismi)</label>
                <input
                  type="text"
                  required
                  placeholder="Masalan: Dilnoza Soliyeva"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Lavozimi / Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as EmployeeRole)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                  >
                    {Object.values(EmployeeRole).map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Telefon raqami</label>
                  <input
                    type="text"
                    placeholder="Masalan: +998 90 123-45-67"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Ishga kirgan sanasi</label>
                  <input
                    type="date"
                    required
                    value={hireDate}
                    onChange={(e) => setHireDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Holati (Status)</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                  >
                    <option value="Faol">Faol</option>
                    <option value="Noactive">Noactive</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg cursor-pointer shadow-sm"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Salary Payment Modal */}
      {isPaymentOpen && selectedEmployee && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1">
                <Coins className="w-5 h-5 text-indigo-500" /> Maosh To'lash
              </h3>
              <button onClick={() => setIsPaymentOpen(false)} className="p-1 hover:bg-slate-100 rounded-full transition cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSavePayment} className="p-6 space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Xodim nomi</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedEmployee.fullName}</p>
                <p className="text-xs text-indigo-600 font-semibold mt-0.5">{selectedEmployee.role}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">To'lov miqdori ({data.currencySymbol})</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">To'lov usuli</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                  >
                    <option value="Naqd">Naqd kassa</option>
                    <option value="Karta">Plastik karta</option>
                    <option value="Bank">Bank hisob raqami</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">To'lov izohi</label>
                <input
                  type="text"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="Masalan: Iyul oyi uchun yakuniy to'lov, avans..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPaymentOpen(false)}
                  className="px-3 py-2 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-4 h-4" /> Kiritish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
