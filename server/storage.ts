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
    const record: MassageRecord = { 
      ...insertRecord, 
      id,
      endTime: this.calculateEndTime(insertRecord.startTime, insertRecord.duration),
      price: this.calculatePrice(insertRecord.duration, insertRecord.course),
      timestamp: Date.now(),
      status: "active"
    };
    this.records.set(id, record);
    return record;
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
