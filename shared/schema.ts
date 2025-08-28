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
  timestamp: z.number()
});

export const insertMassageRecordSchema = massageRecordSchema.omit({
  id: true,
  endTime: true,
  price: true,
  timestamp: true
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
  "Eva Chen"
];
