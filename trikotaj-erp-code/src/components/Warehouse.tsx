/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ERPData, Material, MaterialType, TransactionType, TransactionCategory } from "../types";
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  AlertTriangle, 
  Check, 
  X, 
  Layers, 
  PlusCircle, 
  MinusCircle, 
  FileText 
} from "lucide-react";

interface WarehouseProps {
  data: ERPData;
  onUpdate: (newData: ERPData) => void;
}

export default function Warehouse({ data, onUpdate }: WarehouseProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);

  // Selected material for edit/adjustment
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(0);
  const [adjustType, setAdjustType] = useState<"plus" | "minus">("plus");
  const [adjustCost, setAdjustCost] = useState<number>(0); // Cost if buying more
  const [adjustNotes, setAdjustNotes] = useState<string>("");

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState("");
  const [quantity, setQuantity] = useState<number>(0);
  const [unit, setUnit] = useState<"kg" | "dona" | "metr" | "rulon">("kg");
  const [type, setType] = useState<MaterialType>(MaterialType.MATO);
  const [minLimit, setMinLimit] = useState<number>(10);

  // Filters
  const filteredMaterials = data.materials.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.color.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "All" || m.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleOpenNewForm = () => {
    setEditingId(null);
    setName("");
    setColor("");
    setQuantity(0);
    setUnit("kg");
    setType(MaterialType.MATO);
    setMinLimit(10);
    setIsFormOpen(true);
  };

  const handleEditClick = (mat: Material) => {
    setEditingId(mat.id);
    setName(mat.name);
    setColor(mat.color);
    setQuantity(mat.quantity);
    setUnit(mat.unit);
    setType(mat.type);
    setMinLimit(mat.minLimit);
    setIsFormOpen(true);
  };

  const handleSaveMaterial = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      // Edit
      const updatedMaterials = data.materials.map((m) => {
        if (m.id === editingId) {
          return {
            ...m,
            name,
            color,
            quantity: Number(quantity),
            unit,
            type,
            minLimit: Number(minLimit),
            lastUpdated: new Date().toISOString().split('T')[0]
          };
        }
        return m;
      });

      onUpdate({
        ...data,
        materials: updatedMaterials
      });
    } else {
      // Create new
      const newId = "mat-" + Date.now();
      const newMaterial: Material = {
        id: newId,
        name,
        color,
        quantity: Number(quantity),
        unit,
        type,
        minLimit: Number(minLimit),
        lastUpdated: new Date().toISOString().split('T')[0]
      };

      onUpdate({
        ...data,
        materials: [...data.materials, newMaterial]
      });
    }

    setIsFormOpen(false);
  };

  const handleDeleteMaterial = (id: string, matName: string) => {
    if (confirm(`Haqiqatdan ham "${matName}" materialini o'chirmoqchisiz?`)) {
      onUpdate({
        ...data,
        materials: data.materials.filter((m) => m.id !== id)
      });
    }
  };

  const handleOpenAdjust = (mat: Material, actionType: "plus" | "minus") => {
    setSelectedMaterial(mat);
    setAdjustType(actionType);
    setAdjustAmount(0);
    setAdjustCost(0);
    setAdjustNotes("");
    setIsAdjustOpen(true);
  };

  const handleSaveAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterial) return;

    if (adjustAmount <= 0) {
      alert("Miqdor noldan katta bo'lishi kerak!");
      return;
    }

    let finalQty = selectedMaterial.quantity;
    if (adjustType === "plus") {
      finalQty += adjustAmount;
    } else {
      finalQty = Math.max(0, finalQty - adjustAmount);
    }

    // Update materials list
    const updatedMaterials = data.materials.map((m) => {
      if (m.id === selectedMaterial.id) {
        return {
          ...m,
          quantity: finalQty,
          lastUpdated: new Date().toISOString().split('T')[0]
        };
      }
      return m;
    });

    const updatedTransactions = [...data.transactions];
    
    // If we're adding stock (buying material) and kiritgan xarajat (adjustCost) > 0, log as expense (Chiqim)
    if (adjustType === "plus" && adjustCost > 0) {
      updatedTransactions.push({
        id: "tx-" + Date.now(),
        date: new Date().toISOString().split('T')[0],
        type: TransactionType.CHIQIM,
        category: TransactionCategory.XOMASHYO_XARIDI,
        amount: adjustCost,
        description: `Omborga material xarid qilindi: +${adjustAmount} ${selectedMaterial.unit} ${selectedMaterial.name} (${selectedMaterial.color}). Izoh: ${adjustNotes || 'oddiy xarid'}`
      });
    }

    onUpdate({
      ...data,
      materials: updatedMaterials,
      transactions: updatedTransactions
    });

    setIsAdjustOpen(false);
    setSelectedMaterial(null);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("uz-UZ").format(val) + " " + data.currencySymbol;
  };

  return (
    <div className="space-y-6">
      {/* Control panel header */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Material nomi yoki rangi bo'yicha qidirish..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl transition"
          />
        </div>

        {/* Filters and Action button */}
        <div className="flex flex-wrap items-center gap-2">
          {["All", ...Object.values(MaterialType)].map((typeVal) => (
            <button
              key={typeVal}
              onClick={() => setTypeFilter(typeVal)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition cursor-pointer ${
                typeFilter === typeVal
                  ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {typeVal === "All" ? "Barcha turlari" : typeVal}
            </button>
          ))}

          <button
            onClick={handleOpenNewForm}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 transition active:scale-95 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" /> Yangi Material
          </button>
        </div>
      </div>

      {/* Warehouse Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredMaterials.map((mat) => {
          const isLowStock = mat.quantity <= mat.minLimit;
          return (
            <div 
              key={mat.id} 
              className={`p-5 rounded-2xl bg-white border shadow-xs flex flex-col justify-between gap-4 transition relative ${
                isLowStock ? "border-rose-200 bg-rose-50/10" : "border-slate-100"
              }`}
            >
              {/* Alert tag */}
              {isLowStock && (
                <div className="absolute top-3 right-3 flex items-center gap-1 text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full text-[10px] font-bold border border-rose-100">
                  <AlertTriangle className="w-3 h-3" /> Kam qoldi!
                </div>
              )}

              {/* Material Info */}
              <div>
                <span className={`inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wide ${
                  mat.type === MaterialType.MATO ? 'bg-purple-50 text-purple-700' :
                  mat.type === MaterialType.IP ? 'bg-amber-50 text-amber-700' :
                  'bg-blue-50 text-blue-700'
                }`}>
                  {mat.type}
                </span>

                <h4 className="font-bold text-slate-900 text-sm mt-2">{mat.name}</h4>
                <div className="flex gap-2 text-xs text-slate-500 mt-1">
                  <span>Rang: <span className="font-semibold text-slate-800">{mat.color}</span></span>
                  <span>•</span>
                  <span>Yangilangan: <span className="font-semibold text-slate-700">{mat.lastUpdated}</span></span>
                </div>
              </div>

              {/* Balance */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/50 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Joriy zaxira</p>
                  <p className={`text-xl font-black ${isLowStock ? 'text-rose-700' : 'text-slate-900'}`}>
                    {mat.quantity} <span className="text-xs font-normal text-slate-500">{mat.unit}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Minimum limit</p>
                  <p className="text-xs font-semibold text-slate-700">
                    {mat.minLimit} {mat.unit}
                  </p>
                </div>
              </div>

              {/* Operations and Adjustments */}
              <div className="flex items-center justify-between pt-1">
                {/* Plus / Minus Quick entry buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenAdjust(mat, "plus")}
                    className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                    title="Sotib olish / Qo'shish"
                  >
                    <PlusCircle className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleOpenAdjust(mat, "minus")}
                    className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                    title="Ishlatish / Kamaytirish"
                  >
                    <MinusCircle className="w-5 h-5" />
                  </button>
                </div>

                {/* Edit / Delete actions */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleEditClick(mat)}
                    className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                    title="O'zgartirish"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteMaterial(mat.id, mat.name)}
                    className="p-1.5 text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                    title="O'chirish"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* New/Edit Material Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? "Materialni Tahrirlash" : "Yangi Material Qo'shish"}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="p-1 hover:bg-slate-100 rounded-full transition cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSaveMaterial} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Material Nomi</label>
                <input
                  type="text"
                  required
                  placeholder="Masalan: Suprem (Paxtali mato)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Rangi</label>
                  <input
                    type="text"
                    required
                    placeholder="Masalan: To'q qizil"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Kategoriya turi</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as MaterialType)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                  >
                    {Object.values(MaterialType).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Miqdor (Zaxira)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Hozirgi mavjud"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Birligi</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 bg-white focus:outline-none focus:border-indigo-500 rounded-xl"
                  >
                    <option value="kg">kg</option>
                    <option value="dona">dona</option>
                    <option value="metr">metr</option>
                    <option value="rulon">rulon</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Ogohlantirish Limiti (Min)</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="Min miqdor qolganda ogohlantirsin"
                  value={minLimit}
                  onChange={(e) => setMinLimit(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                />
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

      {/* Adjust Quantity Modal (Plus / Minus Quick action) */}
      {isAdjustOpen && selectedMaterial && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                {adjustType === "plus" ? "Material Sotib olish (Kirim)" : "Material Ishlatish (Chiqim)"}
              </h3>
              <button onClick={() => setIsAdjustOpen(false)} className="p-1 hover:bg-slate-100 rounded-full transition cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSaveAdjustment} className="p-6 space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Material nomi</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">{selectedMaterial.name} ({selectedMaterial.color})</p>
                <p className="text-xs text-slate-400 mt-0.5">Joriy zaxira: {selectedMaterial.quantity} {selectedMaterial.unit}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  {adjustType === "plus" ? "Qo'shiladigan miqdor" : "Sarf qilinadigan miqdor"} ({selectedMaterial.unit})
                </label>
                <input
                  type="number"
                  required
                  min="0.1"
                  step="any"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                  placeholder={`Masalan: 10 ${selectedMaterial.unit}`}
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                />
              </div>

              {/* Expense logging for "plus" (purchasing materials) */}
              {adjustType === "plus" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Xarid Xarajati ({data.currencySymbol})</label>
                  <input
                    type="number"
                    min="0"
                    value={adjustCost}
                    onChange={(e) => setAdjustCost(Math.max(0, parseInt(e.target.value) || 0))}
                    placeholder="Moliyaviy xarajatlarga yozish uchun summani kiriting (Ixtiyoriy)"
                    className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Noldan katta kiritilsa, kassa daftariga material xarajatlari deb qayd etiladi.</p>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Operatsiya izohi</label>
                <input
                  type="text"
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                  placeholder="Masalan: Yangi partiya keldi, Bichuv sexiga tarqatildi..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustOpen(false)}
                  className="px-3 py-2 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-white text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1 ${
                    adjustType === "plus" ? "bg-emerald-600 hover:bg-emerald-500" : "bg-rose-600 hover:bg-rose-500"
                  }`}
                >
                  <Check className="w-4 h-4" /> Tasdiqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
