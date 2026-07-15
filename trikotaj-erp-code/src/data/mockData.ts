import { ERPData, OrderStatus, MaterialType, EmployeeRole, TransactionType, TransactionCategory } from "../types";

export const INITIAL_MOCK_DATA: ERPData = {
  orders: [
    {
      id: "ord-1",
      clientName: "Bobur Textile MCHJ",
      productName: "Erkaklar klassik futbolkasi (Suprem)",
      orderDate: "2026-07-01",
      deadline: "2026-07-20",
      sizes: { S: 150, M: 250, L: 300, XL: 200, XXL: 80, XXXL: 20, Boshqa: 0 },
      totalQuantity: 1000,
      unitPrice: 22000, // 22,000 UZS per piece
      totalPrice: 22000000,
      paidAmount: 12000000,
      status: OrderStatus.TIKUVDA,
      notes: "Yoqasiga qo'shimcha tasma tikilsin. Oq va qora ranglarda."
    },
    {
      id: "ord-2",
      clientName: "Brend Uz Savdo Uyi",
      productName: "Keng o'lchamli Hudi (Kengash)",
      orderDate: "2026-07-05",
      deadline: "2026-07-25",
      sizes: { S: 50, M: 100, L: 150, XL: 120, XXL: 50, XXXL: 30, Boshqa: 0 },
      totalQuantity: 500,
      unitPrice: 85000, // 85,000 UZS
      totalPrice: 42500000,
      paidAmount: 20000000,
      status: OrderStatus.BICHUVDA,
      notes: "Futra 3-iplik matodan, zamoksiz, old cho'ntakli."
    },
    {
      id: "ord-3",
      clientName: "Bolajon Dunyosi",
      productName: "Bolalar paxtali kombinetsiyasi",
      orderDate: "2026-06-25",
      deadline: "2026-07-12",
      sizes: { S: 100, M: 100, L: 100, XL: 0, XXL: 0, XXXL: 0, Boshqa: 0 },
      totalQuantity: 300,
      unitPrice: 35000,
      totalPrice: 10500000,
      paidAmount: 10500000,
      status: OrderStatus.TAYYOR,
      notes: "Tugmalari xavfsiz plastikdan bo'lsin."
    }
  ],
  materials: [
    {
      id: "mat-1",
      name: "Suprem (Paxta, 100%)",
      color: "Qora",
      quantity: 245,
      unit: "kg",
      type: MaterialType.MATO,
      minLimit: 50,
      lastUpdated: "2026-07-10"
    },
    {
      id: "mat-2",
      name: "Suprem (Paxta, 100%)",
      color: "Oq",
      quantity: 180,
      unit: "kg",
      type: MaterialType.MATO,
      minLimit: 50,
      lastUpdated: "2026-07-11"
    },
    {
      id: "mat-3",
      name: "Futra 3-iplik (Penyeli)",
      color: "Kulrang",
      quantity: 320,
      unit: "kg",
      type: MaterialType.MATO,
      minLimit: 80,
      lastUpdated: "2026-07-08"
    },
    {
      id: "mat-4",
      name: "Ribana (Bo'yin va yeng uchun)",
      color: "Qora",
      quantity: 42,
      unit: "kg",
      type: MaterialType.MATO,
      minLimit: 15,
      lastUpdated: "2026-07-09"
    },
    {
      id: "mat-5",
      name: "Tikuv ipi (40/2 polyester)",
      color: "Qora (Coats)",
      quantity: 120,
      unit: "dona",
      type: MaterialType.IP,
      minLimit: 30,
      lastUpdated: "2026-07-05"
    },
    {
      id: "mat-6",
      name: "Zamok (Yarim spiral, metal)",
      color: "Kumush",
      quantity: 450,
      unit: "dona",
      type: MaterialType.FURNITURA,
      minLimit: 100,
      lastUpdated: "2026-07-06"
    },
    {
      id: "mat-7",
      name: "Etiketka (Brend Uz)",
      color: "Logotipli",
      quantity: 12,
      unit: "dona", // Low stock trigger
      type: MaterialType.FURNITURA,
      minLimit: 100,
      lastUpdated: "2026-07-12"
    }
  ],
  employees: [
    {
      id: "emp-admin",
      fullName: "Muhammadbobur Rustamov",
      role: EmployeeRole.BOSHQARUVCHI,
      phone: "+998 90 999-99-99",
      hireDate: "2024-01-01",
      status: "Faol",
      pin: "1993"
    },
    {
      id: "emp-1",
      fullName: "Anvar Karimov",
      role: EmployeeRole.BICHUVCHI,
      phone: "+998 90 123-45-67",
      hireDate: "2025-01-10",
      status: "Faol",
      pin: "1221"
    },
    {
      id: "emp-2",
      fullName: "Dilnoza Soliyeva",
      role: EmployeeRole.TIKUVCHI,
      phone: "+998 93 321-65-43",
      hireDate: "2025-03-15",
      status: "Faol",
      pin: "1221"
    },
    {
      id: "emp-3",
      fullName: "Malika Rustamova",
      role: EmployeeRole.TIKUVCHI,
      phone: "+998 94 987-65-43",
      hireDate: "2025-05-01",
      status: "Faol",
      pin: "1221"
    },
    {
      id: "emp-4",
      fullName: "Sardor Aliyev",
      role: EmployeeRole.DAZMOLCHI,
      phone: "+998 99 555-11-22",
      hireDate: "2025-02-20",
      status: "Faol",
      pin: "1221"
    },
    {
      id: "emp-5",
      fullName: "Jasur Azimov",
      role: EmployeeRole.QADOQLOVCHI,
      phone: "+998 91 444-88-99",
      hireDate: "2025-06-18",
      status: "Faol",
      pin: "1221"
    }
  ],
  workLogs: [
    {
      id: "log-1",
      employeeId: "emp-1",
      orderId: "ord-1",
      date: "2026-07-02",
      operation: "Bichish",
      quantity: 1000,
      ratePerPiece: 1000, // 1,000 UZS per piece cut
      totalEarned: 1000000,
      notes: "Futbolka bichimi to'liq tugallandi.",
      status: "Tasdiqlangan"
    },
    {
      id: "log-2",
      employeeId: "emp-2",
      orderId: "ord-1",
      date: "2026-07-06",
      operation: "Tikish",
      quantity: 400,
      ratePerPiece: 4000, // 4,000 UZS per piece sewn
      totalEarned: 1600000,
      notes: "Old va orqa qismlarni birlashtirish.",
      status: "Tasdiqlangan"
    },
    {
      id: "log-3",
      employeeId: "emp-3",
      orderId: "ord-1",
      date: "2026-07-07",
      operation: "Tikish",
      quantity: 350,
      ratePerPiece: 4000,
      totalEarned: 1400000,
      notes: "Yenglar va yoqa qismlarini tikish.",
      status: "Tasdiqlangan"
    },
    {
      id: "log-4",
      employeeId: "emp-1",
      orderId: "ord-2",
      date: "2026-07-08",
      operation: "Bichish",
      quantity: 250,
      ratePerPiece: 2000, // Hudi cut rate is higher
      totalEarned: 500000,
      notes: "Hudi boshlang'ich bichuv partiyasi.",
      status: "Tasdiqlangan"
    }
  ],
  payments: [
    {
      id: "pay-1",
      employeeId: "emp-1",
      date: "2026-07-10",
      amount: 1200000,
      paymentMethod: "Karta",
      notes: "Iyun oyi yakuniy va iyul avansi."
    },
    {
      id: "pay-2",
      employeeId: "emp-2",
      date: "2026-07-10",
      amount: 1500000,
      paymentMethod: "Naqd",
      notes: "Bajarilgan ishlar hisobidan to'lov."
    }
  ],
  transactions: [
    {
      id: "tx-1",
      date: "2026-07-01",
      type: TransactionType.KIRIM,
      category: TransactionCategory.BUYURTMA_TOLOVI,
      amount: 12000000,
      description: "Bobur Textile ord-1 buyurtmasi uchun 1-avans to'lovi",
      referenceId: "ord-1"
    },
    {
      id: "tx-2",
      date: "2026-07-03",
      type: TransactionType.CHIQIM,
      category: TransactionCategory.XOMASHYO_XARIDI,
      amount: 4500000,
      description: "Suprem qora va oq matolari sotib olindi",
      referenceId: "mat-1"
    },
    {
      id: "tx-3",
      date: "2026-07-05",
      type: TransactionType.KIRIM,
      category: TransactionCategory.BUYURTMA_TOLOVI,
      amount: 20000000,
      description: "Brend Uz ord-2 buyurtmasi uchun avans to'lovi",
      referenceId: "ord-2"
    },
    {
      id: "tx-4",
      date: "2026-07-10",
      type: TransactionType.CHIQIM,
      category: TransactionCategory.ISHCHILAR_MAOSHI,
      amount: 2700000,
      description: "Ishchilar uchun maosh to'lovi (Anvar, Dilnoza)"
    },
    {
      id: "tx-5",
      date: "2026-07-11",
      type: TransactionType.CHIQIM,
      category: TransactionCategory.ARENDA,
      amount: 5000000,
      description: "Sex arenda to'lovi (Iyul oyi uchun)"
    }
  ],
  currencySymbol: "UZS"
};
