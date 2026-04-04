/**
 * Service packages — shared by marketing sections and booking/pricing.
 * @license SPDX-License-Identifier: Apache-2.0
 */

export interface Service {
  id: string;
  title: string;
  /** Marketing line on cards (matches basePriceGbp tier). */
  price: string;
  /** GBP base before vehicle / condition multipliers */
  basePriceGbp: number;
  description: string;
  benefits: string[];
  priceNote?: string;
  outcome: string;
  ctaLabel: string;
}

export const SERVICES: Service[] = [
  {
    id: 'basic',
    title: 'Basic Valet',
    price: 'From £50',
    basePriceGbp: 50,
    description:
      'Keep your car looking fresh with a professional maintenance clean — perfect for regular upkeep without the hassle.',
    benefits: [
      'Safe hand wash & dry',
      'Wheels deep cleaned',
      'Interior vacuumed',
      'Streak-free glass finish',
    ],
    outcome: 'Ideal for maintaining a clean, tidy vehicle without the time or hassle.',
    ctaLabel: 'Book Your Detail',
  },
  {
    id: 'full',
    title: 'Full Detail',
    price: 'From £150',
    basePriceGbp: 150,
    description:
      'A deep, restorative clean that brings your vehicle back to life — inside and out — so it looks and smells like new again.',
    benefits: [
      'Decontamination wash to remove built-up grime',
      'Hand-applied wax for protection & shine',
      'Deep interior steam clean',
      'Leather & fabric conditioning',
    ],
    outcome: 'Perfect for vehicles that need more than just a quick clean.',
    ctaLabel: 'Get Your Car Looking New',
  },
  {
    id: 'premium',
    title: 'Premium Detail',
    price: 'From £200',
    basePriceGbp: 200,
    description:
      'A high-end transformation designed to enhance your vehicle’s appearance and restore its true finish — the package you choose when only the best will do.',
    benefits: [
      'Paint enhancement to improve gloss & reduce swirl marks',
      'Engine bay cleaned & detailed',
      'Premium sealant for lasting protection',
      'Full interior restoration',
    ],
    outcome: 'For those who want their car looking its absolute best.',
    ctaLabel: 'Reserve Your Slot',
  },
  {
    id: 'ceramic',
    title: 'Ceramic Coating',
    price: 'From £400',
    basePriceGbp: 400,
    description:
      'Long-term paint protection with incredible gloss and easy maintenance — preserve your finish and spend less time washing.',
    priceNote: 'Final price depends on vehicle size, condition and prep required.',
    benefits: [
      'Durable 9H ceramic coating',
      '2–5 years protection',
      'Hydrophobic (water-repellent) finish',
      'Protection against UV, dirt & chemicals',
    ],
    outcome: 'Ideal for preserving your vehicle’s finish and reducing future cleaning time.',
    ctaLabel: 'Book Your Detail',
  },
];

/** Query param and custom event so “Book This Service” pre-fills the booking form. */
export const BOOKING_SERVICE_PARAM = 'service';
export const ITQAN_BOOKING_SERVICE_EVENT = 'itqan:booking-service';

export function parseBookingServiceFromUrl(): string | null {
  const raw = new URLSearchParams(window.location.search).get(BOOKING_SERVICE_PARAM);
  if (!raw || !SERVICES.some((s) => s.id === raw)) return null;
  return raw;
}
