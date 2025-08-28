import { MassageRecord, InsertMassageRecord, StaffStatus, predefinedMasseurs, shops } from "@shared/schema";
import { PaymentBreakdown } from "@/types/massage-record";

const STORAGE_KEY = "massage_records";
const STAFF_STATUS_KEY = "staff_status";

export class MassageRecordStorage {
  private getRecords(): MassageRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error reading from localStorage:", error);
      return [];
    }
  }

  private saveRecords(records: MassageRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }

  addRecord(record: InsertMassageRecord): MassageRecord {
    const records = this.getRecords();
    const staffIncome = record.staffType === "freelancer" 
      ? this.calculateFreelancerIncome(record.duration, record.course)
      : this.calculateStaffIncome(record.duration, record.course);
    
    const newRecord: MassageRecord = {
      ...record,
      id: crypto.randomUUID(),
      endTime: this.calculateEndTime(record.startTime, record.duration),
      price: this.calculatePrice(record.duration, record.course),
      timestamp: Date.now(),
      status: "active",
      staffIncome: staffIncome,
      cashPayout: record.staffType === "freelancer" ? staffIncome : 0
    };
    
    records.push(newRecord);
    this.saveRecords(records);
    
    // Update staff status to busy
    this.updateStaffStatus(record.masseur, "busy", record.shop, newRecord.id, newRecord.endTime);
    
    return newRecord;
  }

  getTodayRecords(): MassageRecord[] {
    const records = this.getRecords();
    const today = new Date().toDateString();
    
    return records.filter(record => {
      const recordDate = new Date(record.date).toDateString();
      return recordDate === today;
    });
  }

  getAllRecords(): MassageRecord[] {
    return this.getRecords();
  }

  deleteRecord(id: string): boolean {
    const records = this.getRecords();
    const recordToDelete = records.find(r => r.id === id);
    const filteredRecords = records.filter(record => record.id !== id);
    
    if (filteredRecords.length === records.length) {
      return false; // Record not found
    }
    
    this.saveRecords(filteredRecords);
    
    // Update staff status if this was an active session
    if (recordToDelete && recordToDelete.status === "active") {
      this.updateStaffStatus(recordToDelete.masseur, "Available", recordToDelete.shop);
    }
    
    return true;
  }

  updateRecordPaymentMethod(id: string, paymentMethod: "Cash" | "Credit card" | "QR code"): boolean {
    const records = this.getRecords();
    const recordIndex = records.findIndex(record => record.id === id);
    
    if (recordIndex === -1) {
      return false;
    }
    
    records[recordIndex].paymentMethod = paymentMethod;
    this.saveRecords(records);
    return true;
  }

  updateRecordPrice(id: string, price: number): boolean {
    const records = this.getRecords();
    const recordIndex = records.findIndex(record => record.id === id);
    
    if (recordIndex === -1) {
      return false;
    }
    
    records[recordIndex].price = price;
    this.saveRecords(records);
    return true;
  }

  getTodayPaymentBreakdown(): PaymentBreakdown {
    const todayRecords = this.getTodayRecords();
    
    return todayRecords.reduce(
      (breakdown, record) => {
        switch (record.paymentMethod) {
          case "Cash":
            breakdown.cash += record.price;
            break;
          case "Credit card":
            breakdown.creditCard += record.price;
            break;
          case "QR code":
            breakdown.qrCode += record.price;
            break;
        }
        return breakdown;
      },
      { cash: 0, creditCard: 0, qrCode: 0 }
    );
  }

  getTodayStaffBreakdown(): { regularStaffIncome: number; freelancerIncome: number; totalCashPayouts: number; regularStaffCount: number; freelancerCount: number } {
    const todayRecords = this.getTodayRecords().filter(r => r.status === "completed");
    
    const regularRecords = todayRecords.filter(r => r.staffType === "regular");
    const freelancerRecords = todayRecords.filter(r => r.staffType === "freelancer");
    
    return {
      regularStaffIncome: regularRecords.reduce((sum, r) => sum + (r.staffIncome || 0), 0),
      freelancerIncome: freelancerRecords.reduce((sum, r) => sum + (r.staffIncome || 0), 0),
      totalCashPayouts: freelancerRecords.reduce((sum, r) => sum + (r.cashPayout || 0), 0),
      regularStaffCount: regularRecords.length,
      freelancerCount: freelancerRecords.length
    };
  }


  getTodayTotalSales(): number {
    return this.getTodayRecords().reduce((total, record) => total + record.price, 0);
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

  // Staff Status Management
  private getStaffStatuses(): StaffStatus[] {
    try {
      const data = localStorage.getItem(STAFF_STATUS_KEY);
      const statuses = data ? JSON.parse(data) : [];
      
      // Initialize staff if not exists
      if (statuses.length === 0) {
        return this.initializeStaff();
      }
      
      return statuses;
    } catch (error) {
      console.error("Error reading staff status:", error);
      return this.initializeStaff();
    }
  }

  private saveStaffStatuses(statuses: StaffStatus[]): void {
    try {
      localStorage.setItem(STAFF_STATUS_KEY, JSON.stringify(statuses));
    } catch (error) {
      console.error("Error saving staff status:", error);
    }
  }

  private initializeStaff(): StaffStatus[] {
    const initialStatuses: StaffStatus[] = [];
    
    predefinedMasseurs.forEach((name, index) => {
      const shopIndex = index % shops.length;
      initialStatuses.push({
        name,
        status: "available",
        shop: shops[shopIndex]
      });
    });
    
    this.saveStaffStatuses(initialStatuses);
    return initialStatuses;
  }

  getStaffByShop(shop?: string): StaffStatus[] {
    const allStaff = this.getStaffStatuses();
    if (!shop) return allStaff;
    return allStaff.filter(staff => staff.shop === shop);
  }

  updateStaffStatus(name: string, status: "available" | "busy" | "break", shop?: string, sessionId?: string, endTime?: string): void {
    const statuses = this.getStaffStatuses();
    const staffIndex = statuses.findIndex(s => s.name === name);
    
    if (staffIndex !== -1) {
      statuses[staffIndex].status = status;
      if (shop) statuses[staffIndex].shop = shop;
      if (sessionId) statuses[staffIndex].currentSessionId = sessionId;
      if (endTime) statuses[staffIndex].sessionEndTime = endTime;
      
      if (status === "available") {
        delete statuses[staffIndex].currentSessionId;
        delete statuses[staffIndex].sessionEndTime;
      }
      
      this.saveStaffStatuses(statuses);
    }
  }

  completeSession(recordId: string): void {
    const records = this.getRecords();
    const recordIndex = records.findIndex(r => r.id === recordId);
    
    if (recordIndex !== -1) {
      const record = records[recordIndex];
      records[recordIndex].status = "completed";
      this.saveRecords(records);
      
      // Set staff back to available
      this.updateStaffStatus(record.masseur, "available");
    }
  }

  getActiveRecords(): MassageRecord[] {
    return this.getRecords().filter(record => record.status === "active");
  }

  getTodayActiveRecords(): MassageRecord[] {
    const today = new Date().toDateString();
    return this.getActiveRecords().filter(record => {
      const recordDate = new Date(record.date).toDateString();
      return recordDate === today;
    });
  }

  // Auto-complete sessions that have passed their end time
  autoCompleteExpiredSessions(): void {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const today = new Date().toDateString();
    
    const activeRecords = this.getActiveRecords().filter(record => {
      const recordDate = new Date(record.date).toDateString();
      return recordDate === today;
    });
    
    activeRecords.forEach(record => {
      if (record.endTime && record.endTime <= currentTime) {
        this.completeSession(record.id);
      }
    });
  }
}

export const massageRecordStorage = new MassageRecordStorage();
