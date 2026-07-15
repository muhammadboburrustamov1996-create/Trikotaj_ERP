/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum OrderStatus {
  YANGI = "Yangi",
  BICHUVDA = "Bichuvda",
  TIKUVDA = "Tikuvda",
  QADOQLASHDA = "Qadoqlashda",
  TAYYOR = "Tayyor",
  YETKAZILDI = "Yetkazildi"
}

export interface SizeDetails {
  S: number;
  M: number;
  L: number;
  XL: number;
  XXL: number;
  XXXL: number;
  Boshqa: number;
}

export interface Order {
  id: string;
  clientName: string;
  productName: string; // e.g. "Futbolka", "Hudi"
  orderDate: string;
  deadline: string;
  sizes: SizeDetails;
  totalQuantity: number;
  unitPrice: number; // in USD or UZS, we'll use UZS (or customizable)
  totalPrice: number;
  paidAmount: number;
  status: OrderStatus;
  notes?: string;
}

export enum MaterialType {
  MATO = "Mato",
  FURNITURA = "Furnitura",
  IP = "Ip"
}

export interface Material {
  id: string;
  name: string; // e.g., "Suprem", "Futra 3-iplik", "Tugma", "Ip"
  color: string;
  quantity: number; // e.g., kg, dona, metr
  unit: "kg" | "dona" | "metr" | "rulon";
  type: MaterialType;
  minLimit: number; // Notification alert if falls below
  lastUpdated: string;
}

export enum EmployeeRole {
  BICHUVCHI = "Bichuvchi",
  TIKUVCHI = "Tikuvchi",
  DAZMOLCHI = "Dazmolchi",
  QADOQLOVCHI = "Qadoqlovchi",
  USTO = "Usta",
  BOSHQARUVCHI = "Boshqaruvchi"
}

export interface Employee {
  id: string;
  fullName: string;
  role: EmployeeRole;
  phone: string;
  hireDate: string;
  status: "Faol" | "Noactive";
  pin?: string;             // 4-digit PIN code for login
  telegramChatId?: number;  // Connected Telegram account ID
}

export interface WorkLog {
  id: string;
  employeeId: string;
  orderId: string;
  date: string;
  operation: "Bichish" | "Tikish" | "Dazmollash" | "Qadoqlash";
  quantity: number;
  ratePerPiece: number; // wage per item
  totalEarned: number;
  notes?: string;
  status?: "Kutilmoqda" | "Tasdiqlangan" | "Rad etilgan"; // Approval status
}

export interface EmployeePayment {
  id: string;
  employeeId: string;
  date: string;
  amount: number;
  paymentMethod: "Naqd" | "Karta" | "Bank";
  notes?: string;
}

export enum TransactionType {
  KIRIM = "Kirim",
  CHIQIM = "Chiqim"
}

export enum TransactionCategory {
  BUYURTMA_TOLOVI = "Buyurtma To'lovi",
  XOMASHYO_XARIDI = "Xomashyo Xaridi",
  ISHCHILAR_MAOSHI = "Ishchilar Maoshi",
  KOMUNAL_TOLOVLAR = "Komunal To'lovlar",
  ARENDA = "Arenda",
  USKUNALAR = "Uskunalar / Remont",
  BOSHQA = "Boshqa"
}

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  category: TransactionCategory;
  amount: number;
  description: string;
  referenceId?: string; // e.g. orderId or paymentId
}

export interface ERPData {
  orders: Order[];
  materials: Material[];
  employees: Employee[];
  workLogs: WorkLog[];
  payments: EmployeePayment[];
  transactions: Transaction[];
  currencySymbol: "UZS" | "USD";
}
