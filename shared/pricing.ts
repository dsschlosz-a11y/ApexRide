export const PEAK_SURCHARGE_RATE = 0.25; // 25% surcharge during peak hours
export const PLATFORM_COMMISSION_RATE = 0.25; // Platform takes 25%, driver gets 75%

export const BASE_FARES = {
  ApexEconomy: 35,
  ApexGo: 45,
  ApexComfort: 60,
  ApexXL: 75,
  ApexPremium: 95,
} as const;

export type VehicleType = keyof typeof BASE_FARES;

export function isPeakPeriod(date: Date = new Date()): boolean {
  const day = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const hours = date.getHours();
  
  // Monday to Friday (1-5)
  const isWeekday = day >= 1 && day <= 5;
  
  // Peak hours: 7am-9am (7-8) or 5pm-7pm (17-18)
  const isMorningPeak = hours >= 7 && hours < 9;
  const isEveningPeak = hours >= 17 && hours < 19;
  
  return isWeekday && (isMorningPeak || isEveningPeak);
}

export interface FareCalculation {
  baseFare: number;
  peakSurcharge: number;
  totalFare: number;
  driverEarnings: number;
  platformFee: number;
}

export function calculateFare(vehicleType: VehicleType, requestTime?: Date): FareCalculation {
  const baseFare = BASE_FARES[vehicleType];
  const isPeak = isPeakPeriod(requestTime);
  const peakSurcharge = isPeak ? baseFare * PEAK_SURCHARGE_RATE : 0;
  const totalFare = baseFare + peakSurcharge;
  
  // Driver gets 75%, platform takes 25%
  const platformFee = totalFare * PLATFORM_COMMISSION_RATE;
  const driverEarnings = totalFare - platformFee;
  
  return {
    baseFare,
    peakSurcharge,
    totalFare,
    driverEarnings,
    platformFee,
  };
}
