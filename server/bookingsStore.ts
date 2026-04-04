import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'data', 'bookings.json');

export interface BookingRecord {
  id: string;
  stripeSessionId: string;
  serviceId: string;
  serviceName: string;
  fullPriceGbp: number;
  depositPence: number;
  status: 'deposit_paid';
  createdAt: string;
}

async function ensureDir(): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
}

export async function readBookings(): Promise<BookingRecord[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch (e: unknown) {
    const err = e as NodeJS.ErrnoException;
    if (err.code === 'ENOENT') return [];
    throw e;
  }
}

export async function appendBookingIfNew(
  record: Omit<BookingRecord, 'id' | 'createdAt'>,
): Promise<BookingRecord | null> {
  await ensureDir();
  const existing = await readBookings();
  if (existing.some((b) => b.stripeSessionId === record.stripeSessionId)) {
    return null;
  }
  const full: BookingRecord = {
    ...record,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  existing.push(full);
  await fs.writeFile(DATA_FILE, JSON.stringify(existing, null, 2), 'utf8');
  return full;
}
