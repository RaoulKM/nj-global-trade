import {
  Boxes,
  Building2,
  Compass,
  Factory,
  Landmark,
  ShoppingCart,
  Stamp,
  Cpu,
  Crown,
  MessagesSquare,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  Globe2,
  Lightbulb,
  Package,
  SearchCheck,
  Ship,
  ShoppingBag,
  Truck,
  type LucideProps,
} from "lucide-react";

/**
 * Icônes disponibles pour les services (choisies dans le dashboard par leur nom).
 * Pour en ajouter une : importer l'icône lucide et l'ajouter ici.
 */
export const SERVICE_ICONS = {
  "search-check": SearchCheck,
  ship: Ship,
  truck: Truck,
  lightbulb: Lightbulb,
  "shopping-bag": ShoppingBag,
  cpu: Cpu,
  package: Package,
  boxes: Boxes,
  globe: Globe2,
  "messages-square": MessagesSquare,
  "shield-check": ShieldCheck,
  search: Search,
  plane: Plane,
  crown: Crown,
  sparkles: Sparkles,
  factory: Factory,
  stamp: Stamp,
  building: Building2,
  landmark: Landmark,
  compass: Compass,
  "shopping-cart": ShoppingCart,
} as const;

export type ServiceIconName = keyof typeof SERVICE_ICONS;

export function ServiceIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = SERVICE_ICONS[name as ServiceIconName] ?? Package;
  return <Icon {...props} />;
}
