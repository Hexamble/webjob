import { z } from "zod";

export const massageRecordSchema = z.object({
  id: z.string(),
  masseur: z.string().min(1, "Masseur name is required"),
  course: z.enum(["FR", "HS", "FNS", "BMT", "BAT", "DTM", "THC", "HOM", "PBA", "PBAC"]),
  duration: z.enum(["30", "60", "90", "120"]),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string(),
  price: z.number().min(0),
  paymentMethod: z.enum(["Cash", "Credit card", "QR code"]),
  date: z.string(),
  timestamp: z.number(),
  shop: z.string(),
  status: z.enum(["active", "completed"]).default("active"),
  staffType: z.enum(["regular", "freelancer"]).default("regular"),
  staffIncome: z.number().min(0).default(0),
  cashPayout: z.number().min(0).default(0)
});

export const insertMassageRecordSchema = massageRecordSchema.omit({
  id: true,
  endTime: true,
  price: true,
  timestamp: true,
  status: true,
  staffIncome: true,
  cashPayout: true
});

export const staffStatusSchema = z.object({
  name: z.string(),
  status: z.enum(["available", "busy", "break"]),
  shop: z.string(),
  currentSessionId: z.string().optional(),
  sessionEndTime: z.string().optional()
});

export type MassageRecord = z.infer<typeof massageRecordSchema>;
export type InsertMassageRecord = z.infer<typeof insertMassageRecordSchema>;

export const courseNames: Record<string, string> = {
  FR: "Full Relaxation",
  HS: "Hot Stone", 
  FNS: "Foot & Shoulder",
  BMT: "Body Massage Therapy",
  BAT: "Back & Therapy",
  DTM: "Deep Tissue Massage",
  THC: "Thai Traditional",
  HOM: "Hot Oil Massage",
  PBA: "Prenatal Basic",
  PBAC: "Prenatal Advanced"
};

export const predefinedMasseurs = [
  "Alice Wong",
  "Ben Tan", 
  "Catherine Lee",
  "David Kim",
  "Eva Chen",
  "Sarah Lim",
  "John Smith",
  "Lisa Zhang",
  "Mike Johnson"
];

// Expense tracking schema
export const expenseSchema = z.object({
  id: z.string(),
  description: z.string().min(1, "Description is required"),
  amount: z.number().min(0.01, "Amount must be greater than 0"),
  category: z.enum(["Grab", "Gas", "Commission", "Staff Meal", "Supplies", "Other"]),
  date: z.string(),
  timestamp: z.number(),
  shop: z.string()
});

export const insertExpenseSchema = expenseSchema.omit({
  id: true,
  timestamp: true
});

export type Expense = z.infer<typeof expenseSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;

export const shops = [
  "Shop A - Downtown",
  "Shop B - Mall", 
  "Shop C - Airport"
];

export type StaffStatus = z.infer<typeof staffStatusSchema>;
