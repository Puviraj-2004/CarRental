export interface VehicleFormErrors {
  branch?: string;
  modelId?: string;
  plateNumber?: string;
  basePrice?: string;
}

export const validDailyPrice = (value: number) =>
  Number.isFinite(value) && value > 0 && Math.abs(value * 100 - Math.round(value * 100)) < 0.000001;
