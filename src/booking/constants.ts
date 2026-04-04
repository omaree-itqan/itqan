/** Vehicle body types for pricing and booking context */

export interface VehicleType {
  id: string;
  label: string;
}

export const VEHICLE_TYPES: VehicleType[] = [
  { id: 'hatchback', label: 'Hatchback' },
  { id: 'saloon', label: 'Saloon' },
  { id: 'estate', label: 'Estate' },
  { id: 'suv', label: 'SUV' },
  { id: 'coupe', label: 'Coupe' },
  { id: 'mpv', label: 'MPV' },
  { id: 'van', label: 'Van' },
];

/** Soiling level — images illustrate typical exterior condition */

export interface DirtLevel {
  id: string;
  label: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

export const DIRT_LEVELS: DirtLevel[] = [
  {
    id: 'light',
    label: 'Semi-dirty',
    description: 'Light dust, everyday road film, quick maintenance level.',
    imageSrc:
      'https://images.unsplash.com/photo-1494976388531-d08584c933c8?auto=format&fit=crop&q=80&w=600',
    imageAlt: 'Car exterior with light road dust and everyday grime — semi-dirty condition',
  },
  {
    id: 'moderate',
    label: 'Quite dirty',
    description: 'Visible buildup on panels and wheels; needs a proper deep clean.',
    imageSrc:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=600',
    imageAlt: 'Sports car with noticeable dust and dirt buildup — quite dirty condition',
  },
  {
    id: 'heavy',
    label: 'Very dirty',
    description: 'Heavy soiling, stubborn grime, or long time since last detail.',
    imageSrc:
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600',
    imageAlt: 'SUV after wet muddy conditions — very dirty exterior',
  },
];
