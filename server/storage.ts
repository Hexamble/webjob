import { type MassageRecord, type InsertMassageRecord } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getMassageRecord(id: string): Promise<MassageRecord | undefined>;
  getAllMassageRecords(): Promise<MassageRecord[]>;
  createMassageRecord(record: InsertMassageRecord): Promise<MassageRecord>;
}

export class MemStorage implements IStorage {
  private records: Map<string, MassageRecord>;

  constructor() {
    this.records = new Map();
  }

  async getMassageRecord(id: string): Promise<MassageRecord | undefined> {
    return this.records.get(id);
  }

  async getAllMassageRecords(): Promise<MassageRecord[]> {
    return Array.from(this.records.values());
  }

  async createMassageRecord(insertRecord: InsertMassageRecord): Promise<MassageRecord> {
    const id = randomUUID();
    const staffIncome = insertRecord.staffType === "freelancer" 
      ? this.calculateFreelancerIncome(insertRecord.duration, insertRecord.course)
      : this.calculateStaffIncome(insertRecord.duration, insertRecord.course);
    
    const record: MassageRecord = { 
      ...insertRecord, 
      id,
      endTime: this.calculateEndTime(insertRecord.startTime, insertRecord.duration),
      price: this.calculatePrice(insertRecord.duration, insertRecord.course),
      timestamp: Date.now(),
      status: "active",
      staffIncome: staffIncome,
      cashPayout: insertRecord.staffType === "freelancer" ? staffIncome : 0
    };
    this.records.set(id, record);
    return record;
  }

  private calculateStaffIncome(duration: string, course: string): number {
    const staffIncomeMatrix: { [key: string]: { [course: string]: number } } = {
      "30": {
        FR: 11, HS: 11, FNS: 12, BMT: 12, BAT: 13, DTM: 15, THC: 16, HOM: 17, PBA: 0, PBAC: 0
      },
      "60": {
        FR: 22, HS: 23, FNS: 25, BMT: 25, BAT: 27, DTM: 31, THC: 33, HOM: 34, PBA: 0, PBAC: 0
      },
      "90": {
        FR: 30, HS: 32, FNS: 34, BMT: 34, BAT: 36, DTM: 41, THC: 48, HOM: 50, PBA: 60, PBAC: 65
      },
      "120": {
        FR: 39, HS: 41, FNS: 46, BMT: 46, BAT: 48, DTM: 54, THC: 64, HOM: 66, PBA: 75, PBAC: 80
      }
    };

    const durationPrices = staffIncomeMatrix[duration];
    if (!durationPrices) return 0;
    
    const income = durationPrices[course];
    return income !== undefined ? income : 0;
  }

  private calculateFreelancerIncome(duration: string, course: string): number {
    const freelancerIncomeMatrix: { [key: string]: { [course: string]: number } } = {
      "30": {
        FR: 17, HS: 17, FNS: 19, BMT: 19, BAT: 20, DTM: 21, THC: 0, HOM: 0, PBA: 0, PBAC: 0
      },
      "60": {
        FR: 35, HS: 35, FNS: 38, BMT: 38, BAT: 41, DTM: 43, THC: 0, HOM: 0, PBA: 0, PBAC: 0
      },
      "90": {
        FR: 50, HS: 50, FNS: 55, BMT: 55, BAT: 58, DTM: 60, THC: 0, HOM: 0, PBA: 0, PBAC: 0
      },
      "120": {
        FR: 68, HS: 68, FNS: 74, BMT: 74, BAT: 77, DTM: 79, THC: 0, HOM: 0, PBA: 0, PBAC: 0
      }
    };

    const durationPrices = freelancerIncomeMatrix[duration];
    if (!durationPrices) return 0;
    
    const income = durationPrices[course];
    return income !== undefined ? income : 0;
  }

  private calculateEndTime(startTime: string, duration: string): string {
    if (!startTime || !duration) return "";
    
    const [hours, minutes] = startTime.split(':').map(Number);
    const startMinutes = hours * 60 + minutes;
    const endMinutes = startMinutes + parseInt(duration);
    
    const endHours = Math.floor(endMinutes / 60);
    const endMins = endMinutes % 60;
    
    return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
  }

  private calculatePrice(duration: string, course: string): number {
    // Customer service prices (what customers pay)
    const pricingMatrix: { [key: string]: { [course: string]: number } } = {
      "30": {
        FR: 35, HS: 37, FNS: 40, BMT: 40, BAT: 45, DTM: 49, THC: 55, HOM: 57, PBA: 0, PBAC: 0
      },
      "60": {
        FR: 70, HS: 75, FNS: 80, BMT: 80, BAT: 90, DTM: 98, THC: 110, HOM: 115, PBA: 0, PBAC: 0
      },
      "90": {
        FR: 100, HS: 110, FNS: 115, BMT: 115, BAT: 125, DTM: 140, THC: 165, HOM: 170, PBA: 195, PBAC: 210
      },
      "120": {
        FR: 135, HS: 140, FNS: 155, BMT: 155, BAT: 165, DTM: 185, THC: 215, HOM: 220, PBA: 239, PBAC: 250
      }
    };

    const durationPrices = pricingMatrix[duration];
    if (!durationPrices) return 0;
    
    const price = durationPrices[course];
    return price !== undefined ? price : 0;
  }
}

export const storage = new MemStorage();
