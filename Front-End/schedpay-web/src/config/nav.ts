import {i18n} from "@/config/language/i18n";
import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  Settings,
  Users,
  type LucideIcon, Wrench
} from "lucide-react";

export type I18nKey = keyof typeof i18n["en-EN"];

export type NavChild = {
  titleKey: I18nKey;
  href: string;
};

export type NavItem = {
  titleKey: I18nKey;
  href?: string;
  icon: LucideIcon;
  children?: NavChild[];
};

export const dashboardNav: NavItem[] = [
  { titleKey: "dashboard", href: "/", icon: LayoutDashboard },

  {
    titleKey: "appointments",
    icon: CalendarDays,
    children: [
      { titleKey: "list", href: "/appointments/list" },
      { titleKey: "create", href: "/appointments/create" },
    ],
  },

  {
    titleKey: "sells",
    icon: CreditCard,
    children: [
      { titleKey: "list", href: "/sells/list" },
    ],
  },

  {
    titleKey: "customers",
    icon: Users,
    children: [
      { titleKey: "list", href: "/customers/list" },
      { titleKey: "create", href: "/customers/create" },
    ],
  },

  {
    titleKey: "services",
    icon: Wrench,
    children: [
      { titleKey: "list", href: "/services/list" },
      { titleKey: "create", href: "/services/create" },
    ],
  },

  { titleKey: "settings", href: "/settings", icon: Settings },
];
