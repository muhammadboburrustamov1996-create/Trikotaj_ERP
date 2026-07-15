/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from "react";
import { ERPData } from "../types";
import { INITIAL_MOCK_DATA } from "../data/mockData";
import { 
  Download, 
  Upload, 
  RefreshCcw, 
  Trash2, 
  Settings, 
  Database, 
  Check,
  Coins,
  Globe,
  Bot,
  Send
} from "lucide-react";

interface DataManagementProps {
  data: ERPData;
  onUpdate: (newData: ERPData) => void;
}

export default function DataManagement({ data, onUpdate }: DataManagementProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Export Data to JSON
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Trikotaj_ERP_Zaxira_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import Data from JSON file
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsedData = JSON.parse(event.target?.result as string);
          
          // Basic schema verification
          if (parsedData.orders && parsedData.materials && parsedData.employees) {
            onUpdate(parsedData);
            alert("Ma'lumotlar muvaffaqiyatli tiklandi va yangilandi!");
          } else {
            alert("Xatolik: Yuklangan fayl Trikotaj ERP zaxira formati emas!");
          }
        } catch (error) {
          alert("Xatolik: JSON faylini o'qib bo'lmadi!");
        }
      };
    }
  };

  // Trigger file input click
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Reset to Demo Data
  const handleLoadDemoData = () => {
    if (confirm("Diqqat! Hozirgi barcha ma'lumotlaringiz o'chib ketadi va namuna (demo) ma'lumotlar yuklanadi. Davom etasizmi?")) {
      onUpdate(INITIAL_MOCK_DATA);
    }
  };

  // Reset to Empty
  const handleClearDatabase = () => {
    if (confirm("Diqqat! Ushbu harakat qaytarilmas hisoblanadi. Barcha xodimlar, ombor qoldiqlari, kassa va buyurtmalar Butunlay o'chiriladi. Rozimisiz?")) {
      const emptyData: ERPData = {
        orders: [],
        materials: [],
        employees: [],
        workLogs: [],
        payments: [],
        transactions: [],
        currencySymbol: "UZS"
      };
      onUpdate(emptyData);
    }
  };

  // Change Currency symbol
  const handleToggleCurrency = () => {
    const nextSymbol = data.currencySymbol === "UZS" ? "USD" : "UZS";
    onUpdate({
      ...data,
      currencySymbol: nextSymbol
    });
  };

  return (
    <div className="space-y-6" id="settings-tab">
      
      {/* Title */}
      <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-500" /> Tizim Sozlamalari & Zaxiralash
        </h2>
        <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">
          Ushbu bo'lim orqali dastur ma'lumotlarini xavfsiz fayl ko'rinishida saqlab qo'yishingiz (Download) yoki boshqa kompyuterga 
          yuklashingiz (Upload) mumkin.
        </p>
      </div>

      {/* Telegram Bot Integration Status */}
      <div className="p-6 bg-linear-to-r from-indigo-50 to-blue-50 rounded-2xl border border-indigo-100 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-extrabold text-indigo-950 flex items-center gap-2">
              <Bot className="w-5 h-5 text-indigo-600 animate-bounce" /> Telegram Bot Integratsiyasi: Faol!
            </h3>
            <p className="text-xs text-indigo-800 leading-relaxed max-w-2xl">
              Tizimga muvaffaqiyatli ulangan Telegram bot orqali ishchilar o'z ishlarini yozishi, yangi buyurtma kiritishi va ombor qoldiqlarini kuzatishi mumkin.
            </p>
          </div>
          <a
            href="https://t.me/TrikotajErpBot"
            target="_blank"
            rel="noopener noreferrer"
            className="self-start md:self-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition active:scale-95 shrink-0"
          >
            <Send className="w-3.5 h-3.5" /> Botni Telegramda ochish
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-indigo-100/60">
          <div className="p-3 bg-white rounded-xl border border-indigo-100/40">
            <span className="text-[10px] font-bold text-slate-400 block">BOT USERNAME</span>
            <span className="text-xs font-black text-indigo-900 mt-0.5 block">@TrikotajErpBot</span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-indigo-100/40">
            <span className="text-[10px] font-bold text-slate-400 block">BOT TOKEN</span>
            <span className="text-xs font-mono text-indigo-900 mt-0.5 block">8951175419:AAGliW...tgtNYw</span>
          </div>
          <div className="p-3 bg-white rounded-xl border border-indigo-100/40">
            <span className="text-[10px] font-bold text-slate-400 block">XABAR BERISH HOLATI</span>
            <span className="text-xs font-black text-emerald-600 mt-0.5 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Sinxronizatsiya faol
            </span>
          </div>
        </div>

        <div className="bg-white/50 p-4 rounded-xl text-slate-700 text-xs space-y-2">
          <span className="font-extrabold text-indigo-950 text-[11px] uppercase tracking-wider block">Bot Buyruqlari va Imkoniyatlari:</span>
          <ul className="list-disc pl-4 space-y-1 text-slate-600 text-[11px]">
            <li><b>/start</b> - Botni ishga tushirish va asosiy boshqaruv tugmalarini chiqarish.</li>
            <li><b>✍️ Kunlik ish yozish</b> - Ishchilar o'z bajargan ishlarini (dona hisobida) interaktiv ravishda kiritishadi.</li>
            <li><b>➕ Yangi Buyurtma</b> - Mijoz ismi, mahsulot va miqdorlarni kiritib buyurtma yaratish.</li>
            <li><b>📊 Boshqaruv paneli / 📦 Ombor qoldiqlari / 💰 Kassa</b> - Real vaqtda barcha ko'rsatkichlarni ko'rish.</li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Card: Database Management */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <Database className="w-4 h-4 text-indigo-500" /> Ma'lumotlar bazasi zaxirasi
          </h3>
          <p className="text-xs text-slate-500">Brauzer keshini tozalamaslik uchun ma'lumotlarni kompyuteringizga saqlab boring.</p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {/* Export */}
            <button
              onClick={handleExportData}
              className="flex-1 py-3 px-4 bg-slate-900 hover:bg-slate-800 active:scale-95 transition text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <Download className="w-4 h-4" /> Zaxira yuklab olish (.json)
            </button>

            {/* Import */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportData}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={triggerFileInput}
              className="flex-1 py-3 px-4 border border-slate-200 hover:bg-slate-50 active:scale-95 transition text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" /> Zaxiradan tiklash (.json)
            </button>
          </div>
        </div>

        {/* Right Card: Source Code ZIP Download */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
          <div className="space-y-1.5">
            <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
              <Download className="w-4 h-4 text-emerald-400 animate-pulse" /> Barcha kodlarni yuklab olish (.ZIP)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dasturning barcha manba kodlarini (frontend + backend + telegram bot) bitta <b>ZIP</b> arxiv fayli ko'rinishida yuklab oling va kompyuteringizga saqlab qo'ying.
            </p>
          </div>

          <div className="pt-2">
            <a
              href="/api/download-zip"
              className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-600/15"
            >
              <Download className="w-4 h-4" /> Loyiha kodlarini yuklab olish (ZIP)
            </a>
          </div>
        </div>

        {/* Right Card: Configuration Preferences */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-indigo-500" /> Tizim konfiguratsiyasi
          </h3>
          <p className="text-xs text-slate-500">Valyuta kursi yoki hisob-kitob birligini belgilang.</p>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-700 block">Asosiy Pul Birligi</span>
              <span className="text-[10px] text-slate-400">Jami narxlar, shartnomalar va ish haqi shu valyutada hisoblanadi.</span>
            </div>
            <button
              onClick={handleToggleCurrency}
              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 active:scale-95 transition rounded-xl font-black text-sm text-indigo-600 flex items-center gap-1.5 cursor-pointer"
            >
              <Coins className="w-4 h-4" /> {data.currencySymbol}
            </button>
          </div>
        </div>

        {/* Bottom card: Reset & Demo loader */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm col-span-1 md:col-span-2 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
            <RefreshCcw className="w-4 h-4 text-indigo-500" /> Qayta tiklash va tozalash
          </h3>
          <p className="text-xs text-slate-500">Sinov ma'lumotlarini yuklash yoki barcha yozuvlarni kassa dastasidan butunlay yo'q qilish.</p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={handleLoadDemoData}
              className="py-2.5 px-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <RefreshCcw className="w-4 h-4" /> Namuna (Demo) ma'lumotlarni yuklash
            </button>

            <button
              onClick={handleClearDatabase}
              className="py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition sm:ml-auto"
            >
              <Trash2 className="w-4 h-4" /> Bazani butunlay tozalash (Reset)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
