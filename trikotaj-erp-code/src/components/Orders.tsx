/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ERPData, Order, OrderStatus, SizeDetails, TransactionType, TransactionCategory } from "../types";
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Coins, 
  Check, 
  X, 
  Briefcase, 
  Filter,
  Eye,
  ChevronDown
} from "lucide-react";

interface OrdersProps {
  data: ERPData;
  onUpdate: (newData: ERPData) => void;
}

export default function Orders({ data, onUpdate }: OrdersProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  // Selected items for modal interaction
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentNotes, setPaymentNotes] = useState<string>("");

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [productName, setProductName] = useState("");
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [deadline, setDeadline] = useState("");
  const [unitPrice, setUnitPrice] = useState<number>(20000);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [status, setStatus] = useState<OrderStatus>(OrderStatus.YANGI);
  const [notes, setNotes] = useState("");
  
  // Size breakdown states
  const [sizeS, setSizeS] = useState<number>(0);
  const [sizeM, setSizeM] = useState<number>(0);
  const [sizeL, setSizeL] = useState<number>(0);
  const [sizeXL, setSizeXL] = useState<number>(0);
  const [sizeXXL, setSizeXXL] = useState<number>(0);
  const [sizeXXXL, setSizeXXXL] = useState<number>(0);
  const [sizeBoshqa, setSizeBoshqa] = useState<number>(0);

  // Filter orders
  const filteredOrders = data.orders.filter((o) => {
    const matchesSearch = o.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          o.productName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate helper values
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("uz-UZ").format(val) + " " + data.currencySymbol;
  };

  const handleOpenNewForm = () => {
    setEditingId(null);
    setClientName("");
    setProductName("");
    setOrderDate(new Date().toISOString().split('T')[0]);
    setDeadline("");
    setUnitPrice(20000);
    setPaidAmount(0);
    setStatus(OrderStatus.YANGI);
    setNotes("");
    setSizeS(0);
    setSizeM(0);
    setSizeL(0);
    setSizeXL(0);
    setSizeXXL(0);
    setSizeXXXL(0);
    setSizeBoshqa(0);
    setIsFormOpen(true);
  };

  const handleEditClick = (order: Order) => {
    setEditingId(order.id);
    setClientName(order.clientName);
    setProductName(order.productName);
    setOrderDate(order.orderDate);
    setDeadline(order.deadline);
    setUnitPrice(order.unitPrice);
    setPaidAmount(order.paidAmount);
    setStatus(order.status);
    setNotes(order.notes || "");
    
    setSizeS(order.sizes.S);
    setSizeM(order.sizes.M);
    setSizeL(order.sizes.L);
    setSizeXL(order.sizes.XL);
    setSizeXXL(order.sizes.XXL);
    setSizeXXXL(order.sizes.XXXL);
    setSizeBoshqa(order.sizes.Boshqa);
    
    setIsFormOpen(true);
  };

  const handleSaveOrder = (e: React.FormEvent) => {
    e.preventDefault();
    
    const sizes: SizeDetails = {
      S: Number(sizeS),
      M: Number(sizeM),
      L: Number(sizeL),
      XL: Number(sizeXL),
      XXL: Number(sizeXXL),
      XXXL: Number(sizeXXXL),
      Boshqa: Number(sizeBoshqa),
    };

    const totalQuantity = Object.values(sizes).reduce((sum, val) => sum + val, 0);
    if (totalQuantity <= 0) {
      alert("Iltimos, o'lchamlar bo'yicha kamida bitta kiyim miqdorini kiriting!");
      return;
    }

    const totalPrice = totalQuantity * unitPrice;

    if (editingId) {
      // Edit existing
      const updatedOrders = data.orders.map((o) => {
        if (o.id === editingId) {
          return {
            ...o,
            clientName,
            productName,
            orderDate,
            deadline,
            sizes,
            totalQuantity,
            unitPrice,
            totalPrice,
            paidAmount,
            status,
            notes
          };
        }
        return o;
      });

      onUpdate({
        ...data,
        orders: updatedOrders
      });
    } else {
      // Add new
      const newId = "ord-" + (Date.now());
      const newOrder: Order = {
        id: newId,
        clientName,
        productName,
        orderDate,
        deadline,
        sizes,
        totalQuantity,
        unitPrice,
        totalPrice,
        paidAmount,
        status,
        notes
      };

      // Create transaction if there's pre-paid amount
      const updatedTransactions = [...data.transactions];
      if (paidAmount > 0) {
        updatedTransactions.push({
          id: "tx-" + Date.now(),
          date: orderDate,
          type: TransactionType.KIRIM,
          category: TransactionCategory.BUYURTMA_TOLOVI,
          amount: paidAmount,
          description: `${clientName} buyurtmasi (${productName}) uchun boshlang'ich avans to'lovi`,
          referenceId: newId
        });
      }

      onUpdate({
        ...data,
        orders: [...data.orders, newOrder],
        transactions: updatedTransactions
      });
    }

    setIsFormOpen(false);
  };

  const handleDeleteOrder = (orderId: string, clientName: string) => {
    if (confirm(`Haqiqatdan ham "${clientName}" buyurtmasini o'chirmoqchisiz?`)) {
      const updatedOrders = data.orders.filter((o) => o.id !== orderId);
      // Clean up transactions associated with this order? Usually kept for financial logs, but reference can be cleared
      onUpdate({
        ...data,
        orders: updatedOrders
      });
    }
  };

  const handleOpenPayment = (order: Order) => {
    setSelectedOrder(order);
    setPaymentAmount(order.totalPrice - order.paidAmount);
    setPaymentNotes("Buyurtma yakuniy balansi uchun to'lov");
    setIsPaymentOpen(true);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    if (paymentAmount <= 0) {
      alert("To'lov miqdori noldan katta bo'lishi kerak!");
      return;
    }

    const currentPaid = selectedOrder.paidAmount + paymentAmount;
    if (currentPaid > selectedOrder.totalPrice) {
      if (!confirm("Kiritilgan to'lov buyurtma umumiy summasidan oshib ketmoqda. Davom etasizmi?")) {
        return;
      }
    }

    // Update order paid amount
    const updatedOrders = data.orders.map((o) => {
      if (o.id === selectedOrder.id) {
        return {
          ...o,
          paidAmount: currentPaid
        };
      }
      return o;
    });

    // Register transaction
    const newTx = {
      id: "tx-" + Date.now(),
      date: new Date().toISOString().split('T')[0],
      type: TransactionType.KIRIM,
      category: TransactionCategory.BUYURTMA_TOLOVI,
      amount: paymentAmount,
      description: `${selectedOrder.clientName} buyurtmasi uchun to'lov qabul qilindi. Izoh: ${paymentNotes}`,
      referenceId: selectedOrder.id
    };

    onUpdate({
      ...data,
      orders: updatedOrders,
      transactions: [...data.transactions, newTx]
    });

    setIsPaymentOpen(false);
    setSelectedOrder(null);
  };

  const handleQuickStatusChange = (orderId: string, newStatus: OrderStatus) => {
    const updatedOrders = data.orders.map((o) => {
      if (o.id === orderId) {
        return { ...o, status: newStatus };
      }
      return o;
    });
    onUpdate({
      ...data,
      orders: updatedOrders
    });
  };

  const handleOpenDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Header */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buyurtmachi yoki mahsulot nomi bo'yicha qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl transition"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-2 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
            <Filter className="w-3.5 h-3.5" />
            <span>Filtr:</span>
          </div>
          {["All", ...Object.values(OrderStatus)].map((statusValue) => (
            <button
              key={statusValue}
              onClick={() => setStatusFilter(statusValue)}
              className={`px-3 py-1.5 text-xs font-medium rounded-xl border transition cursor-pointer ${
                statusFilter === statusValue
                  ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {statusValue === "All" ? "Barchasi" : statusValue}
            </button>
          ))}

          {/* Add New Button */}
          <button
            onClick={handleOpenNewForm}
            className="ml-auto px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 transition active:scale-95 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" /> Yangi buyurtma
          </button>
        </div>
      </div>

      {/* Orders Table/Card View */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-sm font-medium">Hech qanday buyurtma topilmadi</p>
            <p className="text-xs text-slate-500">Qidiruv kalit so'zini yoki filtrni tekshirib ko'ring.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 border-b border-slate-100 uppercase">
                  <th className="py-4 px-5">Mijoz va Mahsulot</th>
                  <th className="py-4 px-4">Buyurtma va Muddati</th>
                  <th className="py-4 px-4 text-center">O'lchamlar & Jami</th>
                  <th className="py-4 px-4 text-right">Summa & Balans</th>
                  <th className="py-4 px-4 text-center">Bosqich (Status)</th>
                  <th className="py-4 px-5 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredOrders.map((order) => {
                  const totalPaid = order.paidAmount;
                  const balance = order.totalPrice - totalPaid;
                  const isPaidFull = balance <= 0;
                  
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition">
                      {/* Client / Product details */}
                      <td className="py-4 px-5">
                        <div className="font-semibold text-slate-900">{order.clientName}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{order.productName}</div>
                        {order.notes && (
                          <div className="text-[10px] text-slate-400 max-w-[240px] truncate mt-1 italic">
                            Izoh: {order.notes}
                          </div>
                        )}
                      </td>

                      {/* Dates */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="text-xs text-slate-700">Qabul: <span className="font-medium">{order.orderDate}</span></div>
                        <div className="text-xs text-rose-600 font-semibold mt-1">Muddati: {order.deadline}</div>
                      </td>

                      {/* Sizes & Total */}
                      <td className="py-4 px-4 text-center">
                        <span className="inline-block px-2.5 py-1 bg-slate-100 text-slate-800 rounded-full text-xs font-black">
                          {order.totalQuantity} dona
                        </span>
                        <div className="flex justify-center gap-1 text-[9px] text-slate-500 font-medium mt-1.5 flex-wrap max-w-[150px] mx-auto">
                          {order.sizes.S > 0 && <span>S:{order.sizes.S}</span>}
                          {order.sizes.M > 0 && <span>M:{order.sizes.M}</span>}
                          {order.sizes.L > 0 && <span>L:{order.sizes.L}</span>}
                          {order.sizes.XL > 0 && <span>XL:{order.sizes.XL}</span>}
                          {order.sizes.XXL > 0 && <span>XXL:{order.sizes.XXL}</span>}
                          {order.sizes.XXXL > 0 && <span>3XL:{order.sizes.XXXL}</span>}
                        </div>
                      </td>

                      {/* Sum / Balance */}
                      <td className="py-4 px-4 text-right">
                        <div className="font-bold text-slate-950">{formatCurrency(order.totalPrice)}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">Dona narxi: {formatCurrency(order.unitPrice)}</div>
                        <div className={`text-[10px] font-semibold mt-1.5 ${isPaidFull ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {isPaidFull ? "To'liq to'langan" : `Qoldi: ${formatCurrency(balance)}`}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 text-center">
                        <div className="relative inline-block text-left group">
                          <button className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full cursor-pointer uppercase ${
                            order.status === OrderStatus.YANGI ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                            order.status === OrderStatus.BICHUVDA ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                            order.status === OrderStatus.TIKUVDA ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                            order.status === OrderStatus.QADOQLASHDA ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                            order.status === OrderStatus.TAYYOR ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                            'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            {order.status}
                            <ChevronDown className="w-3 h-3" />
                          </button>
                          
                          {/* Quick change dropdown on hover/click */}
                          <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block hover:block z-20 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 min-w-[130px] space-y-1">
                            {Object.values(OrderStatus).map((statusVal) => (
                              <button
                                key={statusVal}
                                onClick={() => handleQuickStatusChange(order.id, statusVal)}
                                className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg font-medium hover:bg-slate-50 cursor-pointer ${
                                  order.status === statusVal ? 'text-indigo-600 font-bold bg-indigo-50/50' : 'text-slate-700'
                                }`}
                              >
                                {statusVal}
                              </button>
                            ))}
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenDetails(order)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-700 rounded-lg transition cursor-pointer"
                            title="O'lcham tafsilotlari"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenPayment(order)}
                            disabled={isPaidFull}
                            className={`p-1.5 rounded-lg transition cursor-pointer ${
                              isPaidFull 
                                ? 'text-slate-300 cursor-not-allowed' 
                                : 'hover:bg-emerald-50 text-emerald-600 hover:text-emerald-700'
                            }`}
                            title="To'lov qabul qilish"
                          >
                            <Coins className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEditClick(order)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-700 rounded-lg transition cursor-pointer"
                            title="Tahrirlash"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteOrder(order.id, order.clientName)}
                            className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-600 rounded-lg transition cursor-pointer"
                            title="O'chirish"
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

      {/* New/Edit Order Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? "Buyurtmani Tahrirlash" : "Yangi Buyurtma Qo'shish"}
              </h3>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-700 rounded-full transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOrder} className="p-6 space-y-6">
              
              {/* Core fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Mijoz / Firma nomi</label>
                  <input
                    type="text"
                    required
                    placeholder="Mijoz nomi (MCHJ yoki Shaxs)"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Mahsulot Turi</label>
                  <input
                    type="text"
                    required
                    placeholder="Masalan: Erkaklar sarg'ish hudisi"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Buyurtma Berilgan Sana</label>
                  <input
                    type="date"
                    required
                    value={orderDate}
                    onChange={(e) => setOrderDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Topshirish Muddati</label>
                  <input
                    type="date"
                    required
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
              </div>

              {/* Sizes breakdown matrix */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">O'lchamlar Bo'yicha Miqdor (Dona)</span>
                <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 text-center mb-0.5">S</label>
                    <input
                      type="number"
                      min="0"
                      value={sizeS}
                      onChange={(e) => setSizeS(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full p-2 text-center text-sm border border-slate-200 bg-white focus:outline-none rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 text-center mb-0.5">M</label>
                    <input
                      type="number"
                      min="0"
                      value={sizeM}
                      onChange={(e) => setSizeM(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full p-2 text-center text-sm border border-slate-200 bg-white focus:outline-none rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 text-center mb-0.5">L</label>
                    <input
                      type="number"
                      min="0"
                      value={sizeL}
                      onChange={(e) => setSizeL(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full p-2 text-center text-sm border border-slate-200 bg-white focus:outline-none rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 text-center mb-0.5">XL</label>
                    <input
                      type="number"
                      min="0"
                      value={sizeXL}
                      onChange={(e) => setSizeXL(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full p-2 text-center text-sm border border-slate-200 bg-white focus:outline-none rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 text-center mb-0.5">XXL</label>
                    <input
                      type="number"
                      min="0"
                      value={sizeXXL}
                      onChange={(e) => setSizeXXL(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full p-2 text-center text-sm border border-slate-200 bg-white focus:outline-none rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 text-center mb-0.5">3XL</label>
                    <input
                      type="number"
                      min="0"
                      value={sizeXXXL}
                      onChange={(e) => setSizeXXXL(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full p-2 text-center text-sm border border-slate-200 bg-white focus:outline-none rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 text-center mb-0.5">Boshqa</label>
                    <input
                      type="number"
                      min="0"
                      value={sizeBoshqa}
                      onChange={(e) => setSizeBoshqa(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full p-2 text-center text-sm border border-slate-200 bg-white focus:outline-none rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Financial fields & status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Dona Narxi ({data.currencySymbol})</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Masalan: 20000"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Boshlang'ich To'lov (Avans)</label>
                  <input
                    type="number"
                    min="0"
                    disabled={!!editingId} // Prevent changing paid history here directly when editing
                    placeholder="Avans miqdori"
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl disabled:bg-slate-50 disabled:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Ishlab chiqarish Bosqichi</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as OrderStatus)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                  >
                    {Object.values(OrderStatus).map((statusVal) => (
                      <option key={statusVal} value={statusVal}>
                        {statusVal}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Xaridor Talablari va Maxsus Izohlar</label>
                <textarea
                  rows={2}
                  placeholder="Matoning turi, etiketka joylashuvi, zamok, ip rangi haqida eslatmalar..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Check className="w-4 h-4" /> Saqlash
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Payment Entry Modal */}
      {isPaymentOpen && selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">To'lov Qabul Qilish</h3>
              <button onClick={() => setIsPaymentOpen(false)} className="p-1 hover:bg-slate-100 rounded-full transition cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSavePayment} className="p-6 space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Mijoz nomi</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{selectedOrder.clientName}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 block uppercase">Jami summa</span>
                  <span className="text-sm font-bold text-slate-800">{formatCurrency(selectedOrder.totalPrice)}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 block uppercase">Qolgan qarz</span>
                  <span className="text-sm font-bold text-rose-600">{formatCurrency(selectedOrder.totalPrice - selectedOrder.paidAmount)}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">To'lov Miqdori ({data.currencySymbol})</label>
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
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">To'lov izohi</label>
                <input
                  type="text"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="Masalan: Bank o'tkazmasi, kassa raqami"
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPaymentOpen(false)}
                  className="px-3 py-2 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer hover:bg-slate-50"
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

      {/* View Details Modal */}
      {isDetailsOpen && selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-md font-bold text-slate-900">O'lchamlar va buyurtma tafsiloti</h3>
              <button onClick={() => setIsDetailsOpen(false)} className="p-1 hover:bg-slate-100 rounded-full transition cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase">Mijoz nomi</p>
                <p className="font-semibold text-slate-900">{selectedOrder.clientName}</p>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase">Mahsulot turi</p>
                <p className="font-medium text-slate-700">{selectedOrder.productName}</p>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-2">O'lchamlar taqsimoti (dona)</p>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="block font-black text-slate-400 uppercase text-[9px]">S</span>
                    <span className="font-bold text-slate-800 text-sm">{selectedOrder.sizes.S}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="block font-black text-slate-400 uppercase text-[9px]">M</span>
                    <span className="font-bold text-slate-800 text-sm">{selectedOrder.sizes.M}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="block font-black text-slate-400 uppercase text-[9px]">L</span>
                    <span className="font-bold text-slate-800 text-sm">{selectedOrder.sizes.L}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="block font-black text-slate-400 uppercase text-[9px]">XL</span>
                    <span className="font-bold text-slate-800 text-sm">{selectedOrder.sizes.XL}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="block font-black text-slate-400 uppercase text-[9px]">XXL</span>
                    <span className="font-bold text-slate-800 text-sm">{selectedOrder.sizes.XXL}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="block font-black text-slate-400 uppercase text-[9px]">3XL</span>
                    <span className="font-bold text-slate-800 text-sm">{selectedOrder.sizes.XXXL}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="block font-black text-slate-400 uppercase text-[9px]">Boshqa</span>
                    <span className="font-bold text-slate-800 text-sm">{selectedOrder.sizes.Boshqa}</span>
                  </div>
                  <div className="bg-indigo-50 p-2.5 rounded-lg border border-indigo-100">
                    <span className="block font-black text-indigo-500 uppercase text-[9px]">JAMI</span>
                    <span className="font-black text-indigo-700 text-sm">{selectedOrder.totalQuantity}</span>
                  </div>
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="bg-amber-50/50 p-3.5 rounded-xl border border-amber-100 text-xs text-amber-900 leading-relaxed">
                  <span className="font-bold block text-amber-800 mb-1">Maxsus talablar:</span>
                  {selectedOrder.notes}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsDetailsOpen(false)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Yopish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
