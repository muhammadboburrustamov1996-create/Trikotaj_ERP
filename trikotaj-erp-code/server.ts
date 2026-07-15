/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import AdmZip from "adm-zip";
import { INITIAL_MOCK_DATA } from "./src/data/mockData.js";
import { ERPData, OrderStatus, MaterialType, EmployeeRole, TransactionType, TransactionCategory, Order, Material, Employee, WorkLog, EmployeePayment, Transaction } from "./src/types.js";

// Initialize express app
const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

// Helper to get database data
function getDb(): ERPData {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(content);
    }
  } catch (error) {
    console.error("Database read error:", error);
  }
  // If file doesn't exist, create it with initial mock data
  saveDb(INITIAL_MOCK_DATA);
  return INITIAL_MOCK_DATA;
}

// Helper to save database data
function saveDb(data: ERPData) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Database write error:", error);
  }
}

// API Routes
app.get("/api/data", (req, res) => {
  res.json(getDb());
});

app.post("/api/data", (req, res) => {
  const newData = req.body as ERPData;
  if (newData && Array.isArray(newData.orders) && Array.isArray(newData.materials)) {
    saveDb(newData);
    res.json({ success: true, message: "Ma'lumotlar saqlandi!" });
  } else {
    res.status(400).json({ success: false, message: "Noto'g'ri ma'lumot formati" });
  }
});

app.get("/api/download-zip", (req, res) => {
  try {
    const zip = new AdmZip();
    const rootDir = process.cwd();

    function addFilesRecursively(currentPath: string) {
      const items = fs.readdirSync(currentPath);
      for (const item of items) {
        const fullPath = path.join(currentPath, item);
        const relativePath = path.relative(rootDir, fullPath);

        // Exclude patterns
        if (
          item === "node_modules" ||
          item === "dist" ||
          item === ".git" ||
          item === ".cache" ||
          item === "project-code.zip" ||
          item === ".aistudio"
        ) {
          continue;
        }

        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          addFilesRecursively(fullPath);
        } else {
          const zipPath = path.dirname(relativePath);
          const targetZipPath = zipPath === "." ? "" : zipPath;
          zip.addLocalFile(fullPath, targetZipPath);
        }
      }
    }

    addFilesRecursively(rootDir);

    const buffer = zip.toBuffer();
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", 'attachment; filename="trikotaj-erp-code.zip"');
    res.send(buffer);
  } catch (error: any) {
    console.error("ZIP Generation error:", error);
    res.status(500).json({ success: false, error: error.message || "ZIP yaratishda xatolik yuz berdi" });
  }
});

app.get("/api/bot-status", (req, res) => {
  const token = process.env.TELEGRAM_BOT_TOKEN || "8951175419:AAGliWOiVB2dI_MZOdnzzFWjupsx_tgtNYw";
  const maskedToken = token ? `${token.substring(0, 6)}...${token.substring(token.length - 6)}` : "Yo'q";
  res.json({
    active: true,
    botName: "Trikotaj ERP Bot",
    token: maskedToken,
    username: "TrikotajErpBot" // Just as illustrative
  });
});

// TELEGRAM BOT IMPLEMENTATION

// Fallback Telegram Bot Token provided by user
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "8951175419:AAGliWOiVB2dI_MZOdnzzFWjupsx_tgtNYw";

// Track states of users
interface BotState {
  step: string;
  data: any;
}
const userStates = new Map<number, BotState>();

// Helper to send telegram message
async function sendTelegramMessage(chatId: number, text: string, replyMarkup?: any) {
  try {
    const body: any = {
      chat_id: chatId,
      text: text,
      parse_mode: "HTML"
    };
    if (replyMarkup) {
      body.reply_markup = replyMarkup;
    }
    
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    return await res.json();
  } catch (err) {
    console.error("Error sending Telegram message:", err);
  }
}

// Helper to send telegram answer callback query
async function answerCallbackQuery(callbackQueryId: string, text?: string) {
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        callback_query_id: callbackQueryId,
        text: text
      })
    });
  } catch (err) {
    console.error("Error answering callback query:", err);
  }
}

// Helper to edit inline keyboard/text message
async function editMessageText(chatId: number, messageId: number, text: string, replyMarkup?: any) {
  try {
    const body: any = {
      chat_id: chatId,
      message_id: messageId,
      text: text,
      parse_mode: "HTML"
    };
    if (replyMarkup) {
      body.reply_markup = replyMarkup;
    }
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/editMessageText`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  } catch (err) {
    console.error("Error editing Telegram message:", err);
  }
}

/// Role-based keyboards
const ADMIN_KEYBOARD = {
  keyboard: [
    [{ text: "📊 Boshqaruv paneli" }, { text: "📋 Buyurtmalar" }],
    [{ text: "📦 Ombor qoldiqlari" }, { text: "👥 Xodimlar" }],
    [{ text: "💰 Kassa & Moliya" }],
    [{ text: "✍️ Kunlik ish yozish" }, { text: "➕ Yangi Buyurtma" }],
    [{ text: "❌ Chiqish (Log out)" }]
  ],
  resize_keyboard: true,
  one_time_keyboard: false
};

const WORKER_KEYBOARD = {
  keyboard: [
    [{ text: "✍️ Kunlik ish yozish" }],
    [{ text: "📊 Mening hisobim" }],
    [{ text: "❌ Chiqish (Log out)" }]
  ],
  resize_keyboard: true,
  one_time_keyboard: false
};

// Handle Incoming Telegram Message
async function handleMessage(chatId: number, text: string, username?: string) {
  const db = getDb();
  const state = userStates.get(chatId);

  // Find if this chat ID is already linked to an employee
  let loggedInEmp = db.employees.find(e => e.telegramChatId === chatId && e.status === "Faol");

  // Handle logout command
  if (text === "❌ Chiqish (Log out)") {
    if (loggedInEmp) {
      loggedInEmp.telegramChatId = undefined;
      saveDb(db);
    }
    userStates.delete(chatId);

    const activeWorkers = db.employees.filter(e => e.status === "Faol");
    const inlineButtons = activeWorkers.map(e => [
      { text: `${e.fullName} (${e.role})`, callback_data: `auth_emp:${e.id}` }
    ]);
    userStates.set(chatId, {
      step: "WAITING_AUTH_SELECT_EMPLOYEE",
      data: {}
    });

    await sendTelegramMessage(chatId, "🔒 <b>Tizimdan muvaffaqiyatli chiqdingiz.</b>\n\nQayta kirish uchun o'z ism-sharfingizni tanlang:", {
      inline_keyboard: inlineButtons
    });
    return;
  }

  // Authentication check
  if (!loggedInEmp) {
    const currentState = userStates.get(chatId);
    
    // If the user is in WAITING_AUTH_PIN step and typed a message (the PIN)
    if (currentState && currentState.step === "WAITING_AUTH_PIN") {
      const selectedEmpId = currentState.data.employeeId;
      const matchedEmp = db.employees.find(e => e.id === selectedEmpId && e.status === "Faol");
      
      if (!matchedEmp) {
        userStates.delete(chatId);
        await sendTelegramMessage(chatId, "⚠️ Xodim topilmadi. Qayta urinib ko'ring yoki /start yozing.");
        return;
      }
      
      const pin = text.trim();
      if (matchedEmp.pin === pin) {
        // Clear any previous links with this chatId to avoid duplication
        db.employees.forEach(e => {
          if (e.telegramChatId === chatId) {
            e.telegramChatId = undefined;
          }
        });
        
        matchedEmp.telegramChatId = chatId;
        saveDb(db);
        userStates.delete(chatId); // Clear authentication state

        const isBoshqaruvchi = matchedEmp.role === EmployeeRole.BOSHQARUVCHI;
        const kbd = isBoshqaruvchi ? ADMIN_KEYBOARD : WORKER_KEYBOARD;

        const welcomeBack = `<b>✅ Kirish muvaffaqiyatli bajarildi!</b>\n\n` +
          `👤 <b>Foydalanuvchi:</b> ${matchedEmp.fullName}\n` +
          `⚙️ <b>Lavozimi:</b> ${matchedEmp.role}\n\n` +
          `<i>Sizning Telegram profilingiz tizimga bog'landi. Quyidagi menyudan foydalanishingiz mumkin:</i>`;
        
        await sendTelegramMessage(chatId, welcomeBack, kbd);
      } else {
        await sendTelegramMessage(chatId, `⚠️ <b>PIN-kod noto'g'ri!</b>\n\nIltimos, <b>${matchedEmp.fullName}</b> uchun to'g'ri 4 xonali PIN-kodni qaytadan kiriting:\n\n<i>(Yoki bekor qilish/qayta tanlash uchun /start yozing)</i>`);
      }
      return;
    }

    // Default action: show the employee list
    const activeWorkers = db.employees.filter(e => e.status === "Faol");
    if (activeWorkers.length === 0) {
      await sendTelegramMessage(chatId, "⚠️ Tizimda faol xodimlar topilmadi. Avval veb-sayt orqali xodimlarni kiriting.");
      return;
    }

    userStates.set(chatId, {
      step: "WAITING_AUTH_SELECT_EMPLOYEE",
      data: {}
    });

    const inlineButtons = activeWorkers.map(e => [
      { text: `${e.fullName} (${e.role})`, callback_data: `auth_emp:${e.id}` }
    ]);

    const authPrompt = `<b>🇺🇿 Trikotaj ERP Botiga xush kelibsiz!</b>\n\n` +
      `Ushbu tizim faqat ro'yxatdan o'tgan ishchilar va rahbarlar uchun mo'ljallangan.\n\n` +
      `🔑 Davom etish uchun o'zingizning <b>ism-sharfingizni tanlang:</b>`;
    await sendTelegramMessage(chatId, authPrompt, { inline_keyboard: inlineButtons });
    return;
  }

  const isBoshqaruvchi = loggedInEmp.role === EmployeeRole.BOSHQARUVCHI;
  const currentKbd = isBoshqaruvchi ? ADMIN_KEYBOARD : WORKER_KEYBOARD;

  // If user runs /start or cancels
  if (text === "/start" || text === "Bekor qilish" || text === "/cancel") {
    userStates.delete(chatId);
    
    const welcomeText = `<b>🇺🇿 Trikotaj ERP Boshqaruv Paneli</b>\n\n` +
      `👤 <b>Foydalanuvchi:</b> ${loggedInEmp.fullName}\n` +
      `⚙️ <b>Huquqingiz:</b> ${loggedInEmp.role}\n\n` +
      `<i>Quyidagi menyudan kerakli amalni tanlang:</i>`;
      
    await sendTelegramMessage(chatId, welcomeText, currentKbd);
    return;
  }

  // State Machine handling
  if (state) {
    // ---------------- WORKLOG FLOW ----------------
    if (state.step === "WAITING_WORKLOG_QTY") {
      const qty = parseInt(text.trim());
      if (isNaN(qty) || qty <= 0) {
        await sendTelegramMessage(chatId, "⚠️ Iltimos, faqat musbat butun son kiriting (masalan: 120):");
        return;
      }
      state.data.quantity = qty;
      
      // Suggest default piece rates based on operation
      let defaultRate = 1000;
      if (state.data.operation === "Tikish") defaultRate = 4000;
      else if (state.data.operation === "Bichish") defaultRate = 1500;
      else if (state.data.operation === "Dazmollash") defaultRate = 1000;
      else if (state.data.operation === "Qadoqlash") defaultRate = 800;

      state.step = "WAITING_WORKLOG_RATE";
      userStates.set(chatId, state);

      const promptText = `<b>Dona haqini belgilang:</b>\n\n` +
        `Ushbu operatsiya uchun standart narx taxminan: <b>${defaultRate.toLocaleString()} UZS</b>\n\n` +
        `Iltimos, 1 dona mahsulot uchun xodimga to'lanadigan haqni (UZS da) son ko'rinishida kiriting.\n` +
        `Standart narxni qabul qilish uchun <b>0</b> deb yozing:`;
        
      await sendTelegramMessage(chatId, promptText, {
        keyboard: [[{ text: "0" }], [{ text: "Bekor qilish" }]],
        resize_keyboard: true,
        one_time_keyboard: true
      });
      return;
    }

    if (state.step === "WAITING_WORKLOG_RATE") {
      let rate = parseInt(text.trim());
      if (isNaN(rate) || rate < 0) {
        await sendTelegramMessage(chatId, "⚠️ Iltimos, haq miqdorini to'g'ri son ko'rinishida kiriting (yoki 0 deb yozing):");
        return;
      }

      if (rate === 0) {
        // Fallback default rates
        if (state.data.operation === "Tikish") rate = 4000;
        else if (state.data.operation === "Bichish") rate = 1500;
        else if (state.data.operation === "Dazmollash") rate = 1000;
        else if (state.data.operation === "Qadoqlash") rate = 800;
        else rate = 1000;
      }

      state.data.ratePerPiece = rate;
      const totalEarned = state.data.quantity * rate;
      state.data.totalEarned = totalEarned;

      // Save log as pending approval ("Kutilmoqda") for safety!
      const newLog: WorkLog = {
        id: `log-${Date.now()}`,
        employeeId: state.data.employeeId,
        orderId: state.data.orderId,
        date: new Date().toISOString().split("T")[0],
        operation: state.data.operation,
        quantity: state.data.quantity,
        ratePerPiece: rate,
        totalEarned: totalEarned,
        notes: "Telegram bot orqali kiritildi",
        status: "Kutilmoqda" // Worker logs require admin verification!
      };

      db.workLogs.unshift(newLog);
      
      // Save to server database
      saveDb(db);
      userStates.delete(chatId);

      const emp = db.employees.find(e => e.id === newLog.employeeId);
      const ord = db.orders.find(o => o.id === newLog.orderId);

      const confirmText = `<b>✅ Kunlik ish muvaffaqiyatli kiritildi!</b>\n\n` +
        `👤 <b>Xodim:</b> ${emp ? emp.fullName : "Noma'lum"}\n` +
        `📦 <b>Buyurtma:</b> ${ord ? ord.clientName + " - " + ord.productName : "Noma'lum"}\n` +
        `⚙️ <b>Amal (Ish):</b> ${newLog.operation}\n` +
        `🔢 <b>Dona soni:</b> ${newLog.quantity} dona\n` +
        `💵 <b>Dona haqi:</b> ${newLog.ratePerPiece.toLocaleString()} ${db.currencySymbol}\n` +
        `💰 <b>Jami hisoblangan ish haqi:</b> <u>${newLog.totalEarned.toLocaleString()} ${db.currencySymbol}</u>\n\n` +
        `<i>⚠️ Diqqat! Kiritilgan ish <b>"Kutilmoqda"</b> holatida saqlandi. Rahbariyat tekshirib tasdiqlaganidan keyin kassa va hisob-kitoblarga qo'shiladi.</i>`;

      await sendTelegramMessage(chatId, confirmText, currentKbd);
      return;
    }

    // ---------------- NEW ORDER FLOW ----------------
    if (state.step === "WAITING_ORDER_CLIENT") {
      state.data.clientName = text.trim();
      state.step = "WAITING_ORDER_PRODUCT";
      userStates.set(chatId, state);
      await sendTelegramMessage(chatId, "<b>Yangi buyurtma mahsulot nomini kiriting:</b>\n\nMasalan: <code>Futbolka Suprem qora</code>, <code>Hudi Kulrang</code>:", {
        keyboard: [[{ text: "Bekor qilish" }]], resize_keyboard: true
      });
      return;
    }

    if (state.step === "WAITING_ORDER_PRODUCT") {
      state.data.productName = text.trim();
      state.step = "WAITING_ORDER_QTY";
      userStates.set(chatId, state);
      await sendTelegramMessage(chatId, "<b>Buyurtma dona sonini kiriting (faol sonlarda):</b>\n\nMasalan: <code>500</code>, <code>1000</code>:", {
        keyboard: [[{ text: "Bekor qilish" }]], resize_keyboard: true
      });
      return;
    }

    if (state.step === "WAITING_ORDER_QTY") {
      const qty = parseInt(text.trim());
      if (isNaN(qty) || qty <= 0) {
        await sendTelegramMessage(chatId, "⚠️ Iltimos, jami donani to'g'ri son ko'rinishida kiriting (masalan: 1000):");
        return;
      }
      state.data.totalQuantity = qty;
      state.step = "WAITING_ORDER_PRICE";
      userStates.set(chatId, state);
      await sendTelegramMessage(chatId, `<b>1 dona mahsulot narxini kiriting (${db.currencySymbol} da):</b>\n\nMasalan: <code>25000</code> yoki <code>3.5</code> (agar valyuta USD bo'lsa):`, {
        keyboard: [[{ text: "Bekor qilish" }]], resize_keyboard: true
      });
      return;
    }

    if (state.step === "WAITING_ORDER_PRICE") {
      const price = parseFloat(text.trim().replace(/,/g, ''));
      if (isNaN(price) || price <= 0) {
        await sendTelegramMessage(chatId, "⚠️ Iltimos, narxni to'g'ri kiriting (masalan: 22000):");
        return;
      }
      state.data.unitPrice = price;
      state.step = "WAITING_ORDER_PAID";
      userStates.set(chatId, state);
      await sendTelegramMessage(chatId, `<b>Mijoz tomonidan to'langan boshlang'ich summani (avans) kiriting (${db.currencySymbol} da):</b>\n\nAgar avans berilmagan bo'lsa <code>0</code> deb yozing:`, {
        keyboard: [[{ text: "0" }], [{ text: "Bekor qilish" }]], resize_keyboard: true
      });
      return;
    }

    if (state.step === "WAITING_ORDER_PAID") {
      const paid = parseFloat(text.trim().replace(/,/g, ''));
      if (isNaN(paid) || paid < 0) {
        await sendTelegramMessage(chatId, "⚠️ Iltimos, to'lov miqdorini to'g'ri kiriting (yoki 0 deb yozing):");
        return;
      }

      const totalQuantity = state.data.totalQuantity;
      const unitPrice = state.data.unitPrice;
      const totalPrice = totalQuantity * unitPrice;

      // Build Order Object
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        clientName: state.data.clientName,
        productName: state.data.productName,
        orderDate: new Date().toISOString().split("T")[0],
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 14 days default
        sizes: { S: Math.round(totalQuantity * 0.15), M: Math.round(totalQuantity * 0.25), L: Math.round(totalQuantity * 0.3), XL: Math.round(totalQuantity * 0.2), XXL: Math.round(totalQuantity * 0.08), XXXL: Math.round(totalQuantity * 0.02), Boshqa: 0 },
        totalQuantity: totalQuantity,
        unitPrice: unitPrice,
        totalPrice: totalPrice,
        paidAmount: paid,
        status: OrderStatus.YANGI,
        notes: "Telegram bot orqali kiritilgan buyurtma"
      };

      db.orders.unshift(newOrder);

      // Log transaction if there was an advance payment
      if (paid > 0) {
        const newTx: Transaction = {
          id: `tx-${Date.now()}`,
          date: new Date().toISOString().split("T")[0],
          type: TransactionType.KIRIM,
          category: TransactionCategory.BUYURTMA_TOLOVI,
          amount: paid,
          description: `${newOrder.clientName} buyurtmasi uchun boshlang'ich avans to'lovi`,
          referenceId: newOrder.id
        };
        db.transactions.unshift(newTx);
      }

      saveDb(db);
      userStates.delete(chatId);

      const confirmText = `<b>✅ Yangi buyurtma muvaffaqiyatli saqlandi!</b>\n\n` +
        `🏢 <b>Mijoz:</b> ${newOrder.clientName}\n` +
        `👕 <b>Mahsulot:</b> ${newOrder.productName}\n` +
        `🔢 <b>Miqdori:</b> ${newOrder.totalQuantity} dona\n` +
        `💵 <b>Dona narxi:</b> ${newOrder.unitPrice.toLocaleString()} ${db.currencySymbol}\n` +
        `💰 <b>Jami shartnoma summasi:</b> ${newOrder.totalPrice.toLocaleString()} ${db.currencySymbol}\n` +
        `💳 <b>Kiritilgan avans (to'lov):</b> ${newOrder.paidAmount.toLocaleString()} ${db.currencySymbol}\n` +
        `📅 <b>Topshirish muddati (taxminiy):</b> ${newOrder.deadline}\n\n` +
        `<i>Buyurtma holati avtomatik: <b>"Yangi"</b> deb belgilandi.</i>`;

      await sendTelegramMessage(chatId, confirmText, currentKbd);
      return;
    }
  }

  // COMMANDS & KEYBOARD BUTTONS HANDLERS

  // Role Protection
  const adminOnlyCommands = [
    "📊 Boshqaruv paneli",
    "📋 Buyurtmalar",
    "📦 Ombor qoldiqlari",
    "👥 Xodimlar",
    "💰 Kassa & Moliya",
    "➕ Yangi Buyurtma"
  ];

  if (adminOnlyCommands.includes(text) && !isBoshqaruvchi) {
    await sendTelegramMessage(chatId, "⚠️ <b>Ruxsat yo'q!</b>\n\nUshbu ma'lumotlarni ko'rish va o'zgartirish huquqi faqat Rahbar/Admin uchun ruxsat etilgan.", WORKER_KEYBOARD);
    return;
  }

  if (text === "📊 Boshqaruv paneli") {
    const activeOrders = db.orders.filter(o => o.status !== OrderStatus.YETKAZILDI);
    const lowStockCount = db.materials.filter(m => m.quantity <= m.minLimit).length;
    
    // Balance calculation
    let totalKirim = 0;
    let totalChiqim = 0;
    db.transactions.forEach(t => {
      if (t.type === TransactionType.KIRIM) totalKirim += t.amount;
      else totalChiqim += t.amount;
    });
    const balance = totalKirim - totalChiqim;

    const statsText = `<b>📊 TRIKOTAJ SEXI - Boshqaruv Paneli Ko'rsatkichlari</b>\n\n` +
      `📦 <b>Faol buyurtmalar:</b> ${activeOrders.length} ta\n` +
      `👥 <b>Xodimlar soni:</b> ${db.employees.filter(e => e.status === "Faol").length} nafar faol\n` +
      `🧶 <b>Kam qolgan xomashyolar:</b> ${lowStockCount > 0 ? `⚠️ ${lowStockCount} turdagi mahsulot` : "✅ Hammasi yetarli"}\n\n` +
      `<b>💵 Moliyaviy Holat:</b>\n` +
      `  • Kirim: +${totalKirim.toLocaleString()} ${db.currencySymbol}\n` +
      `  • Chiqim: -${totalChiqim.toLocaleString()} ${db.currencySymbol}\n` +
      `  • <b>Kassa Qoldig'i:</b> <u>${balance.toLocaleString()} ${db.currencySymbol}</u>\n\n` +
      `⚙️ <i>Tizim normal holatda ishlamoqda. Real vaqt rejimida yangilangan.</i>`;

    await sendTelegramMessage(chatId, statsText);
    return;
  }

  if (text === "📋 Buyurtmalar") {
    const activeOrders = db.orders.slice(0, 10); // Show latest 10
    if (activeOrders.length === 0) {
      await sendTelegramMessage(chatId, "Hozircha tizimda buyurtmalar yo'q.");
      return;
    }

    let ordersText = `<b>📋 Oxirgi buyurtmalar ro'yxati (Maksimal 10 ta):</b>\n\n`;
    const inlineButtons: any[] = [];

    activeOrders.forEach((o, index) => {
      const percent = Math.round((o.paidAmount / o.totalPrice) * 100);
      ordersText += `${index + 1}. <b>${o.clientName}</b>\n` +
        `   • Mahsulot: ${o.productName}\n` +
        `   • Soni: ${o.totalQuantity} ta | Narxi: ${o.unitPrice.toLocaleString()} ${db.currencySymbol}\n` +
        `   • Shartnoma: ${o.totalPrice.toLocaleString()} ${db.currencySymbol}\n` +
        `   • To'landi: ${o.paidAmount.toLocaleString()} ${db.currencySymbol} (${percent}%)\n` +
        `   • <b>Holati:</b> [<code>${o.status}</code>]\n\n`;
      
      // Add inline button to quickly transition status
      inlineButtons.push([
        { text: `⚙️ status: ${o.clientName.substring(0,12)}...`, callback_data: `edit_status:${o.id}` }
      ]);
    });

    await sendTelegramMessage(chatId, ordersText, { inline_keyboard: inlineButtons });
    return;
  }

  if (text === "📦 Ombor qoldiqlari") {
    let matsText = `<b>📦 OMBORDAGI MATO VA MATERIALLAR QOLDIG'I:</b>\n\n`;
    
    db.materials.forEach((m, index) => {
      const isLow = m.quantity <= m.minLimit;
      const statusEmoji = isLow ? "⚠️ QOLDIG'I OZ!" : "✅";
      matsText += `${index + 1}. <b>${m.name}</b> (${m.color})\n` +
        `   • Miqdori: <b>${m.quantity} ${m.unit}</b> (Min limit: ${m.minLimit} ${m.unit})\n` +
        `   • Turi: ${m.type} | Holat: ${statusEmoji}\n\n`;
    });

    await sendTelegramMessage(chatId, matsText);
    return;
  }

  if (text === "👥 Xodimlar") {
    let empText = `<b>👥 TIZIMDAGI FAOL XODIMLAR RO'YXATI:</b>\n\n`;
    const activeEmps = db.employees.filter(e => e.status === "Faol");

    activeEmps.forEach((e, index) => {
      empText += `${index + 1}. <b>${e.fullName}</b>\n` +
        `   • Lavozimi: <code>${e.role}</code>\n` +
        `   • PIN kod (kirish): <b><code>${e.pin || "Yo'q"}</code></b>\n` +
        `   • Telefon: ${e.phone}\n\n`;
    });

    await sendTelegramMessage(chatId, empText);
    return;
  }

  if (text === "💰 Kassa & Moliya") {
    let totalKirim = 0;
    let totalChiqim = 0;
    db.transactions.forEach(t => {
      if (t.type === TransactionType.KIRIM) totalKirim += t.amount;
      else totalChiqim += t.amount;
    });
    const balance = totalKirim - totalChiqim;

    let finText = `<b>💰 KASSA VA MOLIYAVIY HISOBOT</b>\n\n` +
      `💵 <b>Kassa qoldig'i:</b> <u>${balance.toLocaleString()} ${db.currencySymbol}</u>\n` +
      `📈 Jami kirimlar: +${totalKirim.toLocaleString()} ${db.currencySymbol}\n` +
      `📉 Jami chiqimlar: -${totalChiqim.toLocaleString()} ${db.currencySymbol}\n\n` +
      `<b>📑 Oxirgi 5 ta tranzaksiyalar:</b>\n`;

    const lastTxs = db.transactions.slice(0, 5);
    lastTxs.forEach((t, i) => {
      const mark = t.type === TransactionType.KIRIM ? "➕" : "➖";
      finText += `${i + 1}. ${mark} ${t.amount.toLocaleString()} ${db.currencySymbol} (${t.date})\n` +
        `   • Kategoriya: <i>${t.category}</i>\n` +
        `   • Tavsif: ${t.description}\n\n`;
    });

    await sendTelegramMessage(chatId, finText);
    return;
  }

  // ---------------- PERSONAL WORKER STATS ----------------
  if (text === "📊 Mening hisobim") {
    const myLogs = db.workLogs.filter(l => l.employeeId === loggedInEmp.id);
    const approvedLogs = myLogs.filter(l => l.status === "Tasdiqlangan");
    const pendingLogs = myLogs.filter(l => l.status === "Kutilmoqda");
    
    const totalApproved = approvedLogs.reduce((sum, l) => sum + l.totalEarned, 0);
    const totalPending = pendingLogs.reduce((sum, l) => sum + l.totalEarned, 0);
    
    const myPayments = db.payments.filter(p => p.employeeId === loggedInEmp.id);
    const totalPaid = myPayments.reduce((sum, p) => sum + p.amount, 0);
    
    const balance = totalApproved - totalPaid;
    
    let statsText = `<b>👤 XODIM SHAXSIY HISOBI: ${loggedInEmp.fullName}</b>\n` +
      `💼 Lavozimi: <code>${loggedInEmp.role}</code>\n\n` +
      `<b>💵 Moliyaviy Holatingiz:</b>\n` +
      `  • Tasdiqlangan (ishlab topilgan): <b>${totalApproved.toLocaleString()} ${db.currencySymbol}</b>\n` +
      `  • Tasdiqlash kutilmoqda: <b>${totalPending.toLocaleString()} ${db.currencySymbol}</b>\n` +
      `  • Olgan maoshlaringiz: <b>${totalPaid.toLocaleString()} ${db.currencySymbol}</b>\n` +
      `  • <b>Sizga to'lanishi kerak qoldiq:</b> <u>${balance.toLocaleString()} ${db.currencySymbol}</u>\n\n` +
      `<b>📋 Oxirgi 5 ta kiritgan ishlaringiz:</b>\n`;
      
    const last5 = myLogs.slice(0, 5);
    if (last5.length === 0) {
      statsText += "<i>Hozircha ishlar kiritilmagan.</i>";
    } else {
      last5.forEach((l, idx) => {
        let statusEmoji = "⏳";
        if (l.status === "Tasdiqlangan") statusEmoji = "✅";
        if (l.status === "Rad etilgan") statusEmoji = "❌";
        
        const ord = db.orders.find(o => o.id === l.orderId);
        statsText += `${idx + 1}. ${statusEmoji} <b>${l.quantity} dona</b> - ${l.operation}\n` +
          `   • Buyurtma: ${ord ? ord.clientName : "Noma'lum"}\n` +
          `   • Summa: ${l.totalEarned.toLocaleString()} ${db.currencySymbol} (${l.date})\n` +
          `   • Holati: <i>${l.status || "Kutilmoqda"}</i>\n\n`;
      });
    }
    
    await sendTelegramMessage(chatId, statsText, WORKER_KEYBOARD);
    return;
  }

  // WIZARD INITIALIZATION: ADD WORKLOG
  if (text === "✍️ Kunlik ish yozish" || text === "/worklog") {
    if (db.employees.length === 0) {
      await sendTelegramMessage(chatId, "⚠️ Avval sayt orqali xodimlar kiritishingiz lozim.");
      return;
    }

    if (isBoshqaruvchi) {
      // Admins choose who did the work
      userStates.set(chatId, {
        step: "WAITING_WORKLOG_EMPLOYEE",
        data: {}
      });

      const activeWorkers = db.employees.filter(e => e.status === "Faol");
      const inlineButtons = activeWorkers.map(e => [
        { text: `${e.fullName} (${e.role})`, callback_data: `worklog_emp:${e.id}` }
      ]);

      await sendTelegramMessage(chatId, "<b>👤 Ish bajargan xodimni tanlang:</b>", {
        inline_keyboard: inlineButtons
      });
    } else {
      // Ordinary workers are automatically set to themselves
      userStates.set(chatId, {
        step: "WAITING_WORKLOG_ORDER",
        data: { employeeId: loggedInEmp.id }
      });

      const activeOrders = db.orders.filter(o => o.status !== OrderStatus.YETKAZILDI);
      if (activeOrders.length === 0) {
        userStates.delete(chatId);
        await sendTelegramMessage(chatId, "⚠️ Hozirda faol buyurtmalar yo'q! Avval buyurtma yaratilishi lozim.", currentKbd);
        return;
      }

      const orderButtons = activeOrders.map(o => [
        { text: `${o.clientName} - ${o.productName.substring(0, 15)}`, callback_data: `worklog_ord:${o.id}` }
      ]);

      await sendTelegramMessage(chatId, "<b>👕 Ish qaysi buyurtma uchun bajarildi:</b>", {
        inline_keyboard: orderButtons
      });
    }
    return;
  }

  // WIZARD INITIALIZATION: NEW ORDER
  if (text === "➕ Yangi Buyurtma" || text === "/neworder") {
    userStates.set(chatId, {
      step: "WAITING_ORDER_CLIENT",
      data: {}
    });

    await sendTelegramMessage(chatId, "<b>🏢 Mijoz (kontragent) nomini yuboring:</b>\n\nMasalan: <code>Bobur Textile MCHJ</code> yoki <code>Brend Uz</code>:", {
      keyboard: [[{ text: "Bekor qilish" }]],
      resize_keyboard: true,
      one_time_keyboard: true
    });
    return;
  }

  // If input matches nothing and user is not in state
  const unrecognizedText = `⚠️ <b>Buyruq tushunilmadi!</b>\n\n` +
    `Iltimos, quyidagi tayyor tugmalardan foydalaning yoki barcha faoliyatni bekor qilish uchun /start yozing.`;
  await sendTelegramMessage(chatId, unrecognizedText, currentKbd);
}

// Handle Callback Queries (Inline buttons click)
async function handleCallbackQuery(callbackQuery: any) {
  const chatId = callbackQuery.message.chat.id;
  const messageId = callbackQuery.message.message_id;
  const data = callbackQuery.data;
  const callbackQueryId = callbackQuery.id;
  const db = getDb();

  // Auth employee selected
  if (data.startsWith("auth_emp:")) {
    const empId = data.split(":")[1];
    const emp = db.employees.find(e => e.id === empId && e.status === "Faol");
    if (!emp) {
      await answerCallbackQuery(callbackQueryId, "Xodim topilmadi!");
      return;
    }

    userStates.set(chatId, {
      step: "WAITING_AUTH_PIN",
      data: { employeeId: empId }
    });

    await answerCallbackQuery(callbackQueryId);
    
    const pinPrompt = `👤 Foydalanuvchi: <b>${emp.fullName}</b> (${emp.role})\n\n` +
      `🔑 Davom etish uchun ushbu xodimning <b>4 xonali PIN-kodini</b> yozib yuboring:`;
    
    await editMessageText(chatId, messageId, pinPrompt);
    return;
  }

  // Status edit start
  if (data.startsWith("edit_status:")) {
    const orderId = data.split(":")[1];
    const order = db.orders.find(o => o.id === orderId);
    if (!order) {
      await answerCallbackQuery(callbackQueryId, "Buyurtma topilmadi!");
      return;
    }

    const statuses = [
      OrderStatus.YANGI,
      OrderStatus.BICHUVDA,
      OrderStatus.TIKUVDA,
      OrderStatus.QADOQLASHDA,
      OrderStatus.TAYYOR,
      OrderStatus.YETKAZILDI
    ];

    const buttons = statuses.map(s => [
      { text: `${s === order.status ? "● " : ""}${s}`, callback_data: `set_status:${orderId}:${s}` }
    ]);

    await answerCallbackQuery(callbackQueryId);
    await editMessageText(chatId, messageId, `<b>${order.clientName}</b> buyurtmasi uchun yangi holatni tanlang:`, {
      inline_keyboard: buttons
    });
    return;
  }

  // Set new status
  if (data.startsWith("set_status:")) {
    const parts = data.split(":");
    const orderId = parts[1];
    const newStatus = parts[2] as OrderStatus;
    
    const orderIndex = db.orders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) {
      await answerCallbackQuery(callbackQueryId, "Buyurtma topilmadi!");
      return;
    }

    db.orders[orderIndex].status = newStatus;
    saveDb(db);

    await answerCallbackQuery(callbackQueryId, `Holat muvaffaqiyatli o'zgartirildi: ${newStatus}`);
    
    const textConfirm = `<b>✅ Buyurtma holati yangilandi!</b>\n\n` +
      `🏢 Mijoz: <b>${db.orders[orderIndex].clientName}</b>\n` +
      `👕 Mahsulot: ${db.orders[orderIndex].productName}\n` +
      `🆕 Yangi holat: <b>"${newStatus}"</b>\n\n` +
      `<i>Tizimdagi ma'lumotlar avtomatik yangilandi.</i>`;

    await editMessageText(chatId, messageId, textConfirm);
    return;
  }

  // Worklog employee selected
  if (data.startsWith("worklog_emp:")) {
    const empId = data.split(":")[1];
    const state = userStates.get(chatId);
    if (!state || state.step !== "WAITING_WORKLOG_EMPLOYEE") {
      await answerCallbackQuery(callbackQueryId, "Seans eskirgan. Qaytadan urinib ko'ring.");
      return;
    }

    state.data.employeeId = empId;
    state.step = "WAITING_WORKLOG_ORDER";
    userStates.set(chatId, state);

    await answerCallbackQuery(callbackQueryId);

    // Prompt for order selection
    const activeOrders = db.orders.filter(o => o.status !== OrderStatus.YETKAZILDI);
    if (activeOrders.length === 0) {
      userStates.delete(chatId);
      const loggedInEmp = db.employees.find(e => e.telegramChatId === chatId && e.status === "Faol");
      const kbd = (loggedInEmp && loggedInEmp.role === EmployeeRole.BOSHQARUVCHI) ? ADMIN_KEYBOARD : WORKER_KEYBOARD;
      await sendTelegramMessage(chatId, "⚠️ Hozirda faol buyurtmalar yo'q! Avval buyurtma kiriting.", kbd);
      return;
    }

    const orderButtons = activeOrders.map(o => [
      { text: `${o.clientName} - ${o.productName.substring(0, 15)}`, callback_data: `worklog_ord:${o.id}` }
    ]);

    await editMessageText(chatId, messageId, "<b>👕 Ish qaysi buyurtma uchun bajarildi:</b>", {
      inline_keyboard: orderButtons
    });
    return;
  }

  // Worklog order selected
  if (data.startsWith("worklog_ord:")) {
    const orderId = data.split(":")[1];
    const state = userStates.get(chatId);
    if (!state || state.step !== "WAITING_WORKLOG_ORDER") {
      await answerCallbackQuery(callbackQueryId, "Seans eskirgan. Qaytadan urinib ko'ring.");
      return;
    }

    state.data.orderId = orderId;
    state.step = "WAITING_WORKLOG_OP";
    userStates.set(chatId, state);

    await answerCallbackQuery(callbackQueryId);

    // Prompt for operation type
    const ops = ["Bichish", "Tikish", "Dazmollash", "Qadoqlash"];
    const opButtons = ops.map(op => [
      { text: op, callback_data: `worklog_op:${op}` }
    ]);

    await editMessageText(chatId, messageId, "<b>⚙️ Bajarilgan operatsiya (ish turi):</b>", {
      inline_keyboard: opButtons
    });
    return;
  }

  // Worklog operation selected
  if (data.startsWith("worklog_op:")) {
    const op = data.split(":")[1];
    const state = userStates.get(chatId);
    if (!state || state.step !== "WAITING_WORKLOG_OP") {
      await answerCallbackQuery(callbackQueryId, "Seans eskirgan. Qaytadan urinib ko'ring.");
      return;
    }

    state.data.operation = op;
    state.step = "WAITING_WORKLOG_QTY";
    userStates.set(chatId, state);

    await answerCallbackQuery(callbackQueryId);

    // Prompt for quantity via text message
    await sendTelegramMessage(chatId, `<b>🔢 Bajarilgan jami dona sonini yuboring:</b>\n\nMasalan: <code>150</code>, <code>500</code>.`, {
      keyboard: [[{ text: "Bekor qilish" }]],
      resize_keyboard: true,
      one_time_keyboard: true
    });
    return;
  }
}

// Polling loop for Telegram Bot
let lastUpdateId = 0;
async function pollTelegramBot() {
  console.log(`Telegram Bot polling boshlandi (Token: ${BOT_TOKEN.substring(0, 10)}...)`);
  
  while (true) {
    try {
      const url = `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=15`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP status: ${response.status}`);
      }

      const resData: any = await response.json();
      if (resData.ok && Array.isArray(resData.result)) {
        for (const update of resData.result) {
          lastUpdateId = update.update_id;

          if (update.message) {
            const chatId = update.message.chat.id;
            const text = update.message.text || "";
            const username = update.message.from?.username || "";
            await handleMessage(chatId, text, username);
          } else if (update.callback_query) {
            await handleCallbackQuery(update.callback_query);
          }
        }
      }
    } catch (error) {
      console.error("Telegram bot ulanishda xatolik yuz berdi:", error);
      // Wait before retrying to prevent hammering
      await new Promise(resolve => setTimeout(resolve, 8000));
    }
  }
}

// Start bot polling in background
pollTelegramBot().catch(err => console.error("Polling loop breakdown:", err));


// Vite Middleware Integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server port ${PORT} da faollashdi. http://localhost:${PORT}`);
  });
}

startServer();
