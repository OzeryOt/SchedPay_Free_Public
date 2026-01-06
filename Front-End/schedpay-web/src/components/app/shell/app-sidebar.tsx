"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {Button} from "@/components/ui/button";
import {Sheet, SheetContent, SheetHeader, SheetTitle} from "@/components/ui/sheet";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {i18n} from "@/config/language/i18n";
import {useLanguageContext} from "@/config/language/language-context";

import {dashboardNav, type NavItem as NavConfigItem} from "@/config/nav";
import {cn} from "@/lib/utils";
import {authService} from "@/services/auth.service";
import {motion} from "framer-motion";
import {ChevronDown, ChevronsLeft, ChevronsRight, LogOut, type LucideIcon} from "lucide-react";
import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";
import {useState} from "react";
import {useShell} from "./app-shell";

type SidebarBodyProps = {
  collapsed: boolean;
  onNavigate?: () => void;
  onToggle: () => void;
  showToggle: boolean;
  onLogout: () => void;
};

function RailBrand(
  {
    collapsed,
    onToggle,
    showToggle,
  }: {
    collapsed: boolean;
    onToggle: () => void;
    showToggle: boolean;
  }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 px-3 py-3 min-h-16",
        collapsed && "justify-center"
      )}
    >
      {!collapsed && (
        <div className="flex items-center gap-2">
          <div
            className="h-6 w-6 rounded-xl"
            style={{
              background:
                "linear-gradient(135deg, oklch(from var(--primary) l c h / 1), oklch(from var(--accent) l c h / 1))",
            }}
          />
          <div className="text-sm font-semibold tracking-tight">SchedPay_Free</div>
        </div>
      )}

      {showToggle && (
        <Button
          variant="outline"
          size="icon"
          onClick={onToggle}
          className="rounded-2xl bg-background/40 backdrop-blur border-border/60 hover:bg-accent/40"
        >
          {collapsed ? <ChevronsRight className="h-4 w-4"/> : <ChevronsLeft className="h-4 w-4"/>}
        </Button>
      )}
    </div>
  );
}

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

function firstChildHref(item: { href?: string; children?: { href: string }[] }) {
  return item.href ?? item.children?.[0]?.href ?? "#";
}

function NavLinkItem(
  {
    title,
    href,
    Icon,
    active,
    collapsed,
    onNavigate,
  }: {
    title: string;
    href: string;
    Icon: LucideIcon;
    active: boolean;
    collapsed: boolean;
    onNavigate?: () => void;
  }) {
  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "group relative flex h-11 items-center gap-3 rounded-2xl px-3 text-sm transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        active
          ? "bg-accent text-accent-foreground shadow-sm"
          : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground",
        collapsed && "justify-center px-2"
      )}
    >
      <motion.span
        initial={false}
        animate={{scale: active ? 1.06 : 1}}
        transition={{type: "spring", stiffness: 420, damping: 28}}
        className={cn(
          "relative",
          active && "text-[oklch(from_var(--primary)_l_c_h/1)]"
        )}
      >
        <Icon className="h-5 w-5"/>
      </motion.span>

      {!collapsed && <span className="truncate">{title}</span>}

      {active && (
        <span
          className="absolute right-2 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full"
          style={{background: "oklch(from var(--primary) l c h / 1)"}}
        />
      )}
    </Link>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{title}</TooltipContent>
    </Tooltip>
  );
}

function NavGroupItem({
                        title,
                        Icon,
                        items,
                        collapsed,
                        open,
                        setOpen,
                        active,
                        onNavigate,
                        pathname,
                      }: {
  title: string;
  Icon: LucideIcon;
  items: { title: string; href: string }[];
  collapsed: boolean;
  open: boolean;
  setOpen: (v: boolean) => void;
  active: boolean;
  onNavigate?: () => void;
  pathname: string;
}) {
  if (collapsed) {
    return (
      <NavLinkItem
        title={title}
        href={items[0]?.href ?? "#"}
        Icon={Icon}
        active={active}
        collapsed
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="space-y-1">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-sm transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          active
            ? "bg-accent text-accent-foreground shadow-sm"
            : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
        )}
      >
        <Icon className="h-5 w-5"/>
        <span className="truncate">{title}</span>
        <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", open && "rotate-180")}/>
      </button>

      {open &&
        items.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            onClick={onNavigate}
            className={cn(
              "ml-8 flex h-9 items-center rounded-xl px-3 text-sm transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              isActivePath(pathname, c.href)
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
            )}
          >
            {c.title}
          </Link>
        ))}
    </div>
  );
}

function SidebarBody({collapsed, onNavigate, onToggle, showToggle, onLogout}: SidebarBodyProps) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const {lang} = useLanguageContext();
  const t = i18n[lang];

  return (
    <TooltipProvider delayDuration={120}>
      <div className="flex h-full flex-col">
        <div className="relative">
          <RailBrand collapsed={collapsed} onToggle={onToggle} showToggle={showToggle}/>
          <div className="px-3 pb-2">
            <div className="h-px w-full opacity-70" style={{background: "oklch(from var(--border) l c h / 1)"}}/>
          </div>
        </div>

        <div className="flex-1 px-2 py-3 space-y-1">
          {dashboardNav.map((item: NavConfigItem) => {
            const active = item.href
              ? isActivePath(pathname, item.href)
              : item.children?.some((c) => isActivePath(pathname, c.href));

            if (item.children?.length) {
              return (
                <NavGroupItem
                  key={item.titleKey}
                  title={t[item.titleKey]}
                  Icon={item.icon}
                  items={item.children.map((c) => ({...c, title: t[c.titleKey]}))}
                  collapsed={collapsed}
                  open={openGroups[item.titleKey]}
                  setOpen={(v) => setOpenGroups((p) => ({...p, [item.titleKey]: v}))}
                  active={!!active}
                  onNavigate={onNavigate}
                  pathname={pathname}
                />
              );
            }

            return (
              <NavLinkItem
                key={item.titleKey}
                title={t[item.titleKey]}
                href={firstChildHref(item)}
                Icon={item.icon}
                active={!!active}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            );
          })}
        </div>

        <div className="p-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "w-full rounded-2xl transition-colors",
                  collapsed ? "justify-center" : "justify-start gap-3",
                  "text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                )}
              >
                <LogOut className="h-4 w-4"/>
                {!collapsed && t.logout}
              </Button>
            </AlertDialogTrigger>

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t.logoutTitle}</AlertDialogTitle>
                <AlertDialogDescription>{t.logoutDescription}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    onLogout();
                    onNavigate?.();
                  }}
                >
                  {t.logout}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <div className="mt-auto p-3">
          {!collapsed && (
            <div className="rounded-2xl border border-border/60 bg-card/55 p-3 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-medium">{t.freeTier}</div>
                <span
                  className="h-2 w-2 rounded-full"
                  style={{background: "oklch(from var(--accent) l c h / 1)"}}
                />
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{t.freeTierDescription}</div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full w-[45%] rounded-full"
                  style={{
                    background:
                      "linear-gradient(90deg, oklch(from var(--primary) l c h / 1), oklch(from var(--accent) l c h / 1))",
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

export function AppSidebar() {
  const {collapsed, setCollapsed, mobileOpen, setMobileOpen} = useShell();
  const router = useRouter();

  const handleLogout = () => {
    authService.logout();
    setMobileOpen(false);
    router.replace("/auth/login");
  };

  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden border-r lg:block",
          "bg-sidebar/70 text-sidebar-foreground backdrop-blur-xl border-border/60",
          collapsed ? "w-22" : "w-78"
        )}
      >
        <SidebarBody
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
          showToggle
          onLogout={handleLogout}
        />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-78 p-0 bg-sidebar text-sidebar-foreground">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>

          <SidebarBody
            collapsed={false}
            onNavigate={() => setMobileOpen(false)}
            onToggle={() => {
            }}
            showToggle={false}
            onLogout={handleLogout}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
