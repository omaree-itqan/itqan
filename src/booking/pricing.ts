import { SERVICES } from '../data/services';

/** Multiplier by `VehicleType.id` — tune to match your pricing. */
export const VEHICLE_MULTIPLIERS: Record<string, number> = {
  hatchback: 1,
  saloon: 1.05,
  estate: 1.08,
  suv: 1.15,
  coupe: 1.04,
  mpv: 1.12,
  van: 1.18,
};

/** Multiplier by `DirtLevel.id` */
export const DIRT_MULTIPLIERS: Record<string, number> = {
  light: 1,
  moderate: 1.12,
  heavy: 1.28,
};

export function estimatePriceGbp(serviceId: string, vehicleId: string, dirtId: string): number {
  const service = SERVICES.find((s) => s.id === serviceId);
  if (!service) return 0;
  const v = VEHICLE_MULTIPLIERS[vehicleId] ?? 1;
  const d = DIRT_MULTIPLIERS[dirtId] ?? 1;
  return Math.round(service.basePriceGbp * v * d);
}

export function formatEstimatedPrice(gbp: number): string {
  return `Estimated from £${gbp}`;
}
