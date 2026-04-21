"use client";

import { useRouter } from "next/navigation";
import {
  Building2, CreditCard, BarChart3, ToggleLeft,
  TrendingUp, Users, DollarSign, Activity, ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { DEMO_TENANTS, SUBSCRIPTION_PLANS } from "@/lib/mock-data";

const QUICK_LINKS = [
  { label: "Kelola Tenant", desc: "Lihat & kelola semua tenant aktif", icon: Building2, href: "/admin/tenants" },
  { label: "Kelola Langganan", desc: "Billing, upgrade, dan pembayaran", icon: CreditCard, href: "/admin/subscriptions" },
  { label: "Analytics Global", desc: "Statistik semua tenant", icon: BarChart3, href: "/admin/analytics" },
  { label: "Feature Flags", desc: "Toggle fitur per tenant", icon: ToggleLeft, href: "/admin/feature-flags" },
];

export default function AdminPage() {
  const router = useRouter();

  const totalTenants = DEMO_TENANTS.length;
  const activeTenants = DEMO_TENANTS.filter((t) => t.subscription_status === "active").length;
  const trialTenants = DEMO_TENANTS.filter((t) => t.subscription_status === "trial").length;
  const mrr = DEMO_TENANTS.filter((t) => t.subscription_status === "active").reduce((sum, t) => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === t.subscription_plan);
    return sum + (plan?.price ?? 0);
  }, 0);

  const STATS = [
    { label: "Total Tenant", value: String(totalTenants), icon: Building2, color: "text-foreground" },
    { label: "Tenant Aktif", value: String(activeTenants), icon: Users, color: "text-success" },
    { label: "Trial Aktif", value: String(trialTenants), icon: Activity, color: "text-info" },
    { label: "MRR", value: formatCurrency(mrr), icon: DollarSign, color: "text-primary" },
  ];

  const PLAN_DIST = [
    { plan: "basic", label: "Basic", count: DEMO_TENANTS.filter(t => t.subscription_plan === "basic").length, color: "text-blue-400", bg: "bg-blue-500/10" },
    { plan: "pro", label: "Pro", count: DEMO_TENANTS.filter(t => t.subscription_plan === "pro").length, color: "text-primary", bg: "bg-primary/10" },
    { plan: "enterprise", label: "Enterprise", count: DEMO_TENANTS.filter(t => t.subscription_plan === "enterprise").length, color: "text-amber-400", bg: "bg-amber-500/10" },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Monitor semua tenant, pendapatan, dan aktivitas sistem KasirPOS</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className={`text-xl font-bold ${color}`}>{value}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {QUICK_LINKS.map(({ label, desc, icon: Icon, href }) => (
          <Card
            key={href}
            className="cursor-pointer hover:border-primary/40 transition-colors"
            onClick={() => router.push(href)}
          >
            <CardContent className="p-5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{label}</p>
                <p className="text-xs text-muted-foreground truncate">{desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent tenants */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">Tenant Terdaftar</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs h-7 gap-1" onClick={() => router.push("/admin/tenants")}>
              Lihat Semua <ArrowRight className="w-3 h-3" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {DEMO_TENANTS.slice(0, 5).map((t, i) => (
            <div
              key={t.id}
              className={`flex items-center gap-3 py-3 ${i < 4 ? "border-b border-border/50" : ""}`}
            >
              <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0 text-sm font-bold text-muted-foreground">
                {t.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{t.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{t.subdomain}.kasirpos.id</p>
              </div>
              <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full capitalize">{t.subscription_plan}</span>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0 shrink-0" onClick={() => router.push(`/admin/tenants/${t.id}`)}>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Plan distribution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLAN_DIST.map(({ label, count, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
                <TrendingUp className={`w-6 h-6 ${color}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Paket {label}</p>
                <p className={`text-2xl font-bold ${color}`}>{count} <span className="text-sm font-normal text-muted-foreground">tenant</span></p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
