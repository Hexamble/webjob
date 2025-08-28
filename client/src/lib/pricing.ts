import { PricingMatrix } from "@/types/massage-record";

export const pricingMatrix: PricingMatrix = {
  "30": {
    FR: 13, HS: 13, FNS: 13, BMT: 13, BAT: 13, DTM: 13, THC: 13, HOM: 13, PBA: 13, PBAC: 13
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

export function calculatePrice(duration: string, course: string): number {
  const durationPrices = pricingMatrix[duration];
  if (!durationPrices) return 0;
  
  const price = durationPrices[course];
  return price !== undefined ? price : 0;
}

export function calculateEndTime(startTime: string, duration: string): string {
  if (!startTime || !duration) return "";
  
  const [hours, minutes] = startTime.split(':').map(Number);
  const startMinutes = hours * 60 + minutes;
  const endMinutes = startMinutes + parseInt(duration);
  
  const endHours = Math.floor(endMinutes / 60);
  const endMins = endMinutes % 60;
  
  return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
}
