"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShieldAlert, Building2, CreditCard, BarChart3,
  ToggleLeft, ChevronRight, ArrowLeft, Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const ADMIN_NAV = [
  { href: "/admin/tenants", label: "Tenant", icon: Building2, desc: "Kelola semua tenant" },
  { href: "/admin/subscriptions", label: "Langganan", icon: CreditCard, desc: "Billing & pembayaran" },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3, desc: "Statistik global" },
  { href: "/admin/feature-flags", label: "Feature Flags", icon: ToggleLeft, desc: "Toggle fitur per tenant" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Admin top bar */}
      <header className="h-14 border-b border-border bg-card flex items-center px-4 gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-destructive/15 flex items-center justify-center">
            <ShieldAlert className="w-4 h-4 text-destructive" />
          </div>
          <span className="font-bold text-sm">Super Admin Panel</span>
          <Badge variant="outline" className="text-[10px] text-destructive border-destructive/30">
            System
          </Badge>
        </div>
        <nav className="hidden md:flex items-center gap-1 flex-1">
          {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-destructive/10 text-destructive"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Link>
            );
          })}
        </nav>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-xs ml-auto"
          onClick={() => router.push("/dashboard")}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Dashboard
        </Button>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
