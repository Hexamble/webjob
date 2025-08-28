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

export interface SettlementData {
  totalCustomers: number;
  totalSales: number;
  paymentBreakdown: PaymentBreakdown;
  date: string;
}
