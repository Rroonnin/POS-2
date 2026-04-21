"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ShoppingCart, Package, Tag, ClipboardList,
  Users, BarChart3, Settings, ChevronLeft, ChevronRight,
  Store, Zap, Crown, LogOut, Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/stores";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/dashboard",  label: "Dashboard",    icon: LayoutDashboard },
  { href: "/pos",        label: "Kasir / POS",  icon: ShoppingCart,    highlight: true },
  { href: "/products",   label: "Produk",        icon: Package },
  { href: "/categories", label: "Kategori",      icon: Tag },
  { href: "/orders",     label: "Transaksi",     icon: ClipboardList },
  { href: "/customers",  label: "Pelanggan",     icon: Users },
  { href: "/reports",    label: "Laporan",       icon: BarChart3 },
  { href: "/settings",   label: "Pengaturan",    icon: Settings },
];

const ADMIN_NAV = [
  { href: "/admin",              label: "Panel Admin",    icon: Shield },
  { href: "/admin/tenants",      label: "Tenant",         icon: Store },
  { href: "/admin/analytics",    label: "Analytics",      icon: BarChart3 },
];

const PLAN_COLORS: Record<string, string> = {
  trial: "text-muted-foreground",
  basic: "text-blue-400",
  pro: "text-indigo-400",
  enterprise: "text-amber-400",
};

const PLAN_ICONS: Record<string, React.ElementType> = {
  trial: Zap,
  basic: Zap,
  pro: Crown,
  enterprise: Crown,
};

export function AppSidebar() {
  const pathname = usePathname();
  const { user, tenant, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  const plan = tenant?.subscription_plan ?? "trial";
  const PlanIcon = PLAN_ICONS[plan] ?? Zap;
  const isSuperAdmin = user?.role === "super_admin";

  const navItems = isSuperAdmin ? ADMIN_NAV : NAV_ITEMS;

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "relative flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-200 shrink-0",
          collapsed ? "w-16" : "w-60"
        )}
      >
        {/* Logo */}
        <div className={cn("flex items-center gap-3 px-4 h-16 border-b border-sidebar-border", collapsed && "justify-center px-0")}>
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary shrink-0">
            <ShoppingCart className="w-4 h-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground truncate">KasirPOS</p>
              <p className="text-xs text-muted-foreground truncate">{tenant?.name ?? "Super Admin"}</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {!isSuperAdmin && !collapsed && (
            <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Menu Utama</p>
          )}
          {navItems.map(({ href, label, icon: Icon, highlight }: { href: string; label: string; icon: React.ElementType; highlight?: boolean }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            return (
              <Tooltip key={href}>
                <TooltipTrigger asChild>
                  <Link
                    href={href}
                    className={cn(
                      "flex items-center gap-3 px-2 py-2 rounded-md text-sm font-medium transition-colors touch-target",
                      active
                        ? "bg-primary/15 text-primary"
                        : highlight
                        ? "text-primary border border-primary/30 hover:bg-primary/10"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground",
                      collapsed && "justify-center px-0 w-10 mx-auto"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!collapsed && <span className="truncate">{label}</span>}
                    {!collapsed && highlight && <Badge variant="secondary" className="ml-auto text-[10px] px-1.5 py-0">F4</Badge>}
                  </Link>
                </TooltipTrigger>
                {collapsed && <TooltipContent side="right">{label}</TooltipContent>}
              </Tooltip>
            );
          })}
        </nav>

        {/* Subscription badge */}
        {!isSuperAdmin && !collapsed && (
          <div className="px-3 py-2 mx-2 mb-2 rounded-lg bg-secondary/60 border border-border/50">
            <div className={cn("flex items-center gap-2 text-xs font-medium", PLAN_COLORS[plan])}>
              <PlanIcon className="w-3.5 h-3.5" />
              <span className="capitalize">Paket {plan}</span>
            </div>
            {plan === "trial" && (
              <Link href="/settings/subscription" className="text-[10px] text-primary underline-offset-2 hover:underline">
                Upgrade sekarang →
              </Link>
            )}
          </div>
        )}

        {/* User + Logout */}
        <div className={cn("border-t border-sidebar-border p-2", collapsed && "flex flex-col items-center")}>
          {!collapsed && (
            <div className="flex items-center gap-2 px-2 py-1.5 mb-1">
              <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                {user?.name?.[0] ?? "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium truncate">{user?.name}</p>
                <p className="text-[10px] text-muted-foreground capitalize truncate">{user?.role?.replace("_", " ")}</p>
              </div>
            </div>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className={cn("w-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 text-xs", collapsed ? "w-10 px-0" : "justify-start gap-2")}
              >
                <LogOut className="w-3.5 h-3.5" />
                {!collapsed && "Keluar"}
              </Button>
            </TooltipTrigger>
            {collapsed && <TooltipContent side="right">Keluar</TooltipContent>}
          </Tooltip>
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 z-10 w-6 h-6 rounded-full bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shadow-sm"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>
    </TooltipProvider>
  );
}
