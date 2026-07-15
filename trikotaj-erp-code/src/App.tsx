/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ERPData, Employee, EmployeeRole } from "./types";
import { INITIAL_MOCK_DATA } from "./data/mockData";
import Dashboard from "./components/Dashboard";
import Orders from "./components/Orders";
import Warehouse from "./components/Warehouse";
import Production from "./components/Production";
import Employees from "./components/Employees";
import Finance from "./components/Finance";
import DataManagement from "./components/DataManagement";
import Login from "./components/Login";
import WorkerDashboard from "./components/WorkerDashboard";

import { 
  LayoutDashboard, 
  ShoppingBag, 
  Layers, 
  Activity, 
  Users, 
  DollarSign, 
  Settings, 
  Menu, 
  X,
  Sparkles,
  RefreshCcw,
  LogOut
} from "lucide-react";

export default function App() {
  // Load initial state from localStorage or fallback to mock data
  const [data, setData] = useState<ERPData>(INITIAL_MOCK_DATA);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // User session state
  const [currentUser, setCurrentUser] = useState<Employee | null>(() => {
    try {
      const saved = localStorage.getItem("trikotaj_erp_current_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLoginSuccess = (user: Employee) => {
    setCurrentUser(user);
    localStorage.setItem("trikotaj_erp_current_user", JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("trikotaj_erp_current_user");
  };

  // Function to load latest data from Express server
  const fetchServerData = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch("/api/data");
      if (response.ok) {
        const serverData = await response.json();
        setData(serverData);
        localStorage.setItem("trikotaj_erp_db", JSON.stringify(serverData));
      }
    } catch (e) {
      console.error("Failed to fetch data from Express server:", e);
      // Fallback to localStorage
      try {
        const stored = localStorage.getItem("trikotaj_erp_db");
        if (stored) {
          setData(JSON.parse(stored));
        }
      } catch (localError) {
        console.error("Failed to load local storage data fallback:", localError);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Fetch data from server on mount
  useEffect(() => {
    fetchServerData();
  }, []);

  // Handle child component database updates and send to server
  const handleDataUpdate = async (newData: ERPData) => {
    setData(newData);
    localStorage.setItem("trikotaj_erp_db", JSON.stringify(newData));
    
    try {
      await fetch("/api/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newData)
      });
    } catch (e) {
      console.error("Failed to post data update to server:", e);
    }
  };

  // Nav items configuration
  const navigationItems = [
    { id: "dashboard", label: "Boshqaruv Paneli", icon: LayoutDashboard },
    { id: "orders", label: "Buyurtmalar (Orders)", icon: ShoppingBag },
    { id: "warehouse", label: "Xomashyo & Ombor", icon: Layers },
    { id: "production", label: "Ishlab Chiqarish", icon: Activity },
    { id: "employees", label: "Xodimlar & Lavozimlar", icon: Users },
    { id: "finance", label: "Moliya & Kassa", icon: DollarSign },
    { id: "data", label: "Zaxira & Sozlamalar", icon: Settings },
  ];

  // Helper to get active tab title
  const activeTabLabel = navigationItems.find(item => item.id === activeTab)?.label || "Trikotaj ERP";

  if (!currentUser) {
    return <Login data={data} onLoginSuccess={handleLoginSuccess} />;
  }

  if (currentUser.role !== EmployeeRole.BOSHQARUVCHI) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans p-4" id="worker-layout">
        <WorkerDashboard 
          currentUser={currentUser} 
          data={data} 
          onUpdate={handleDataUpdate} 
          onLogout={handleLogout} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans" id="root-layout">
      
      {/* Mobile top navigation header */}
      <header className="md:hidden bg-slate-900 text-white py-4 px-5 flex items-center justify-between sticky top-0 z-40 border-b border-slate-800 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-sm text-white tracking-wider">
            T
          </div>
          <span className="font-bold text-sm tracking-wider">Trikotaj ERP</span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition cursor-pointer"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 border-r border-slate-800 shrink-0 select-none">
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-lg text-white tracking-widest shadow-lg shadow-indigo-600/10">
            T
          </div>
          <div>
            <h1 className="font-extrabold text-white text-sm tracking-wider leading-none">Trikotaj ERP</h1>
            <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase mt-1 inline-block">Ishlab chiqarish</span>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-left py-2.5 px-3 rounded-xl font-medium text-xs flex items-center gap-3 transition cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer with simple system label & Logout */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="text-[10px] text-slate-500 font-bold mb-1">
            Admin: {currentUser?.fullName}
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-xl font-bold text-[11px] text-rose-400 hover:text-white hover:bg-rose-950/40 transition cursor-pointer flex items-center gap-2 border border-rose-950/20"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-400" />
            Tizimdan chiqish
          </button>
          <div className="text-[9px] text-slate-600 text-center font-medium pt-1">
            Trikotaj ERP v1.0 • Local Database
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Navigation overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-30 md:hidden bg-slate-900/80 backdrop-blur-xs flex">
          <div className="w-72 bg-slate-950 text-slate-300 flex flex-col p-6 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between pb-6 border-b border-slate-800 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-white text-sm">
                  T
                </div>
                <span className="font-bold text-sm text-white">Trikotaj ERP</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1 hover:bg-slate-800 text-slate-400 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-1.5 flex-1">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-left py-3 px-3.5 rounded-xl font-semibold text-xs flex items-center gap-3 transition cursor-pointer ${
                      isActive
                        ? "bg-indigo-600 text-white"
                        : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <div className="pt-6 border-t border-slate-800 space-y-3">
              <div className="text-[10px] text-slate-500 font-bold text-center">
                Admin: {currentUser?.fullName}
              </div>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full py-2.5 px-3 rounded-xl font-bold text-xs text-rose-400 hover:text-white hover:bg-rose-950/40 transition cursor-pointer flex items-center justify-center gap-2 border border-rose-950/25"
              >
                <LogOut className="w-4 h-4 text-rose-400" />
                Tizimdan chiqish
              </button>
              <div className="text-[10px] text-slate-600 text-center">
                Trikotaj ERP v1.0 • Local Storage
              </div>
            </div>
          </div>
          {/* Backdrop closer */}
          <div className="flex-1 cursor-pointer" onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col p-5 md:p-8 max-w-7xl mx-auto w-full space-y-6 overflow-x-hidden">
        {/* Breadcrumb / Section Header */}
        <div className="hidden md:flex justify-between items-center pb-2 border-b border-slate-200/50">
          <div>
            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Bo'lim</span>
            <h2 className="text-xl font-extrabold text-slate-950 mt-0.5">{activeTabLabel}</h2>
          </div>
          
          {/* Quick status ticker */}
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 bg-white border border-slate-100 px-4 py-2 rounded-xl shadow-xs">
            <button
              onClick={fetchServerData}
              disabled={isSyncing}
              className="flex items-center gap-1.5 hover:text-indigo-600 transition cursor-pointer"
              title="Serverdan (Telegram botdan) ma'lumotlarni yangilash"
            >
              <RefreshCcw className={`w-3.5 h-3.5 text-indigo-500 ${isSyncing ? "animate-spin" : ""}`} />
              <span>Sinxronizatsiya: <span className="text-slate-800 font-bold">{isSyncing ? "Yangilanmoqda..." : "Faol"}</span></span>
            </button>
            <div className="w-px h-3 bg-slate-200" />
            <span>Kassa: <span className="text-slate-800 font-bold">{data.currencySymbol}</span></span>
          </div>
        </div>

        {/* Current Active Component Render */}
        <div className="flex-1">
          {activeTab === "dashboard" && (
            <Dashboard data={data} onNavigate={setActiveTab} />
          )}
          {activeTab === "orders" && (
            <Orders data={data} onUpdate={handleDataUpdate} />
          )}
          {activeTab === "warehouse" && (
            <Warehouse data={data} onUpdate={handleDataUpdate} />
          )}
          {activeTab === "production" && (
            <Production data={data} onUpdate={handleDataUpdate} />
          )}
          {activeTab === "employees" && (
            <Employees data={data} onUpdate={handleDataUpdate} />
          )}
          {activeTab === "finance" && (
            <Finance data={data} onUpdate={handleDataUpdate} />
          )}
          {activeTab === "data" && (
            <DataManagement data={data} onUpdate={handleDataUpdate} />
          )}
        </div>
      </main>

    </div>
  );
}
