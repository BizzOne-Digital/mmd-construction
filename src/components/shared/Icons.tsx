import {
  Building2,
  ClipboardCheck,
  Factory,
  GraduationCap,
  HardHat,
  Ruler,
  Store,
  Wrench,
  Users,
  Handshake,
  ShieldCheck,
  Lightbulb,
  CalendarCheck,
  Target,
  MessagesSquare,
  BadgeCheck,
  Scale,
  Gauge,
  type LucideIcon,
} from "lucide-react";

export const SERVICE_ICONS: Record<string, LucideIcon> = {
  hardhat: HardHat,
  clipboard: ClipboardCheck,
  building: Building2,
  ruler: Ruler,
  wrench: Wrench,
  factory: Factory,
};

export const SECTOR_ICONS: LucideIcon[] = [Factory, Store, GraduationCap];
export const VALUE_ICONS: LucideIcon[] = [Users, HardHat, ShieldCheck, Lightbulb, CalendarCheck, Target];
export const APPROACH_ICONS: LucideIcon[] = [HardHat, Lightbulb, Scale, Handshake, BadgeCheck, MessagesSquare];
export const CORE_VALUE_ICONS: LucideIcon[] = [BadgeCheck, ShieldCheck, Gauge, Handshake, Users];

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = SERVICE_ICONS[name] ?? HardHat;
  return <Icon className={className} strokeWidth={1.6} aria-hidden />;
}
