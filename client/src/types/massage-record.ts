export interface PricingMatrix {
  [key: string]: {
    [course: string]: number;
  };
}

export interface PaymentBreakdown {
  cash: number;
  creditCard: number;
  qrCode: number;
}

export interface StaffBreakdown {
  regularStaffIncome: number;
  freelancerIncome: number;
  totalCashPayouts: number;
  regularStaffCount: number;
  freelancerCount: number;
}

export interface ExpenseBreakdown {
  total: number;
  byCategory: { [category: string]: number };
}

export interface SettlementData {
  totalCustomers: number;
  totalSales: number;
  paymentBreakdown: PaymentBreakdown;
  staffBreakdown?: StaffBreakdown;
  expenseBreakdown?: ExpenseBreakdown;
  netCash?: number;
  date: string;
}
