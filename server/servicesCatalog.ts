/**
 * Server-side allowlist — must stay in sync with src/data/services.ts (ids + base GBP).
 */

export interface ServerService {
  id: string;
  title: string;
  basePriceGbp: number;
}

export const SERVER_SERVICES: ServerService[] = [
  { id: 'basic', title: 'Basic Valet', basePriceGbp: 50 },
  { id: 'full', title: 'Full Detail', basePriceGbp: 150 },
  { id: 'premium', title: 'Premium Detail', basePriceGbp: 200 },
  { id: 'ceramic', title: 'Ceramic Coating', basePriceGbp: 400 },
];

export function getServerService(serviceId: string): ServerService | undefined {
  return SERVER_SERVICES.find((s) => s.id === serviceId);
}

export function depositPenceFromFullGbp(fullPriceGbp: number): number {
  return Math.round(fullPriceGbp * 100 * 0.2);
}
