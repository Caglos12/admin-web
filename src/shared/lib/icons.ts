import {
  Box,
  BriefcaseBusiness,
  ChartBar,
  Circle,
  FileText,
  History,
  IdCard,
  LayoutDashboard,
  Network,
  Settings,
  Shield,
  ShoppingCart,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

/**
 * Los módulos guardan el icono como texto (ej. "pi pi-users" o "users").
 * Aquí se traduce a un icono de lucide; agrega los que vayas usando.
 */
const ICONS: Record<string, LucideIcon> = {
  shield: Shield,
  users: Users,
  "id-card": IdCard,
  sitemap: Network,
  history: History,
  box: Box,
  warehouse: Warehouse,
  "chart-bar": ChartBar,
  file: FileText,
  cog: Settings,
  "shopping-cart": ShoppingCart,
  home: LayoutDashboard,
  briefcase: BriefcaseBusiness,
};

export function resolveIcon(name: string | null | undefined): LucideIcon {
  if (!name) return Circle;
  const key = name.replace(/^pi\s+pi-/, "").trim();
  return ICONS[key] ?? Circle;
}
