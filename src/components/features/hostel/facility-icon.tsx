import {
  Bath,
  BatteryCharging,
  Car,
  CircleCheck,
  Cctv,
  Dumbbell,
  Refrigerator,
  Shirt,
  Snowflake,
  Tv,
  UtensilsCrossed,
  WashingMachine,
  Wifi,
  type LucideIcon,
} from 'lucide-react';

// The API sends a generic icon name per facility (master data); unknown names get a check mark.
const ICONS: Record<string, LucideIcon> = {
  snowflake: Snowflake,
  wifi: Wifi,
  battery: BatteryCharging,
  utensils: UtensilsCrossed,
  bath: Bath,
  shirt: Shirt,
  laundry: WashingMachine,
  car: Car,
  parking: Car,
  cctv: Cctv,
  tv: Tv,
  gym: Dumbbell,
  fridge: Refrigerator,
};

export function FacilityIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = ICONS[icon] ?? CircleCheck;
  return <Icon aria-hidden className={className} />;
}
