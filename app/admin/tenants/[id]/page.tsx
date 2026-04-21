"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import {
  Building2, ArrowLeft, Edit2, Save, Crown,
  CheckCircle2, XCircle, Clock, AlertTriangle,
  Users, Package, ShoppingCart, CreditCard,
  Globe, Phone, Mail, MapPin, Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DEMO_TENANTS, DEMO_ORDERS, DEMO_PRODUCTS, SUBSCRIPTION_PLANS } from "@/lib/mock-data";
import { formatDate, formatCurrency, SUBSCRIPTION_PLAN_LABELS } from "@/lib/format";
import type { SubscriptionPlan, SubscriptionStatus } from "@/lib/types";

const PLAN_BADGE: Record<SubscriptionPlan, string> = {
  trial: "bg-muted text-muted-foreground border-border",
  basic: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  pro: "bg-primary/10 text-primary border-primary/20",
  enterprise: "bg-amber-500/10 text-amber-500 border-amber-500/20",
};

const STATUS_CONFIG: Record<SubscriptionStatus, { label: string; className: string; icon: React.ElementType }> = {
  active: { label: "Aktif", className: "badge-success", icon: CheckCircle2 },
  trial: { label: "Trial", className: "badge-info", icon: Clock },
  expired: { label: "Expired", className: "badge-destructive", icon: XCircle },
  cancelled: { label: "Cancelled", className: "badge-warning", icon: AlertTriangle },
};

export default function TenantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const tenant = DEMO_TENANTS.find((t) => t.id === id) ?? DEMO_TENANTS[0];
  const currentPlan = SUBSCRIPTION_PLANS.find((p) => p.id === tenant.subscription_plan);
  const statusCfg = STATUS_CONFIG[tenant.subscription_status];
  const StatusIcon = statusCfg.icon;

  // Mock stats
  const tenantOrders = DEMO_ORDERS.filter((o) => o.tenant_id === tenant.id);
  const tenantRevenue = tenantOrders.filter((o) => o.status === "completed").reduce((s, o) => s + o.total_amount, 0);
  const tenantProducts = DEMO_PRODUCTS.filter((p) => p.tenant_id === tenant.id);

  const infoRows = [
    { icon: Globe, label: "Subdomain", value: `${tenant.subdomain}.kasirpos.id` },
    { icon: Phone, label: "Telepon", value: tenant.config.business.phone || "—" },
    { icon: Mail, label: "Email", value: tenant.config.business.email || "—" },
    { icon: MapPin, label: "Alamat", value: tenant.config.business.address || "—" },
    { icon: Calendar, label: "Terdaftar", value: formatDate(tenant.created_at) },
  ];

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold">{tenant.name}</h1>
            <Badge variant="outline" className={`text-[10px] gap-1 ${PLAN_BADGE[tenant.subscription_plan]}`}>
              <Crown className="w-2.5 h-2.5" />
              {SUBSCRIPTION_PLAN_LABELS[tenant.subscription_plan]}
            </Badge>
            <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${statusCfg.className}`}>
              <StatusIcon className="w-2.5 h-2.5" />
              {statusCfg.label}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5 font-mono">{tenant.id}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => router.push(`/admin/tenants/${id}/config`)}>
            <Edit2 className="w-3.5 h-3.5" />
            Edit Konfigurasi
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Left: info */}
        <div className="md:col-span-2 space-y-5">
          {/* Basic info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                Informasi Bisnis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {infoRows.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <Icon className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-sm font-medium">{value}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Subscription */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-primary" />
                Detail Langganan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-muted/40 rounded-lg">
                  <p className="text-xs text-muted-foreground">Paket Saat Ini</p>
                  <p className="font-bold mt-0.5">{currentPlan?.name ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">{currentPlan ? formatCurrency(currentPlan.price) + "/bulan" : "—"}</p>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg">
                  <p className="text-xs text-muted-foreground">Berlaku Hingga</p>
                  <p className="font-bold mt-0.5">{formatDate(tenant.subscription_expires_at)}</p>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg">
                  <p className="text-xs text-muted-foreground">Outlet Diizinkan</p>
                  <p className="font-bold mt-0.5">{currentPlan?.limits.outlets === -1 ? "Unlimited" : currentPlan?.limits.outlets}</p>
                </div>
                <div className="p-3 bg-muted/40 rounded-lg">
                  <p className="text-xs text-muted-foreground">Produk Diizinkan</p>
                  <p className="font-bold mt-0.5">{currentPlan?.limits.products === -1 ? "Unlimited" : currentPlan?.limits.products}</p>
                </div>
              </div>
              {currentPlan && (
                <div className="mt-3">
                  <p className="text-xs font-semibold text-muted-foreground mb-2">Fitur Termasuk</p>
                  <div className="flex flex-wrap gap-1.5">
                    {currentPlan.features.map((f) => (
                      <Badge key={f} variant="secondary" className="text-[10px]">
                        <CheckCircle2 className="w-2.5 h-2.5 mr-1 text-success" />
                        {f}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Feature flags */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Status Fitur</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(tenant.config.features).map(([key, val]) => (
                  <div key={key} className="flex items-center gap-2 p-2 rounded-lg bg-muted/30">
                    <div className={`w-2 h-2 rounded-full ${val ? "bg-success" : "bg-muted-foreground/30"}`} />
                    <span className="text-xs capitalize">{key.replace(/_/g, " ")}</span>
                    <Badge variant="outline" className={`text-[10px] ml-auto px-1.5 ${val ? "text-success border-success/20" : "text-muted-foreground"}`}>
                      {val ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: stats */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Statistik Tenant</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { icon: ShoppingCart, label: "Total Transaksi", value: tenantOrders.length, color: "text-primary" },
                { icon: CreditCard, label: "Total Pendapatan", value: formatCurrency(tenantRevenue), color: "text-success" },
                { icon: Package, label: "Total Produk", value: tenantProducts.length, color: "text-info" },
                { icon: Users, label: "Karyawan", value: "3", color: "text-foreground" },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Icon className={`w-3.5 h-3.5 ${color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className={`font-bold text-sm ${color}`}>{value}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Konfigurasi Aktif</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { label: "Pajak", value: `${tenant.config.pos.default_tax_percent}%` },
                { label: "Service Charge", value: `${tenant.config.pos.service_charge_percent}%` },
                { label: "Zona Waktu", value: tenant.config.business.timezone },
                { label: "Mata Uang", value: tenant.config.business.currency },
                { label: "Ukuran Kertas", value: tenant.config.printer.paper_size },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{label}</span>
                  <code className="bg-muted px-1.5 py-0.5 rounded font-mono">{value}</code>
                </div>
              ))}
            </CardContent>
          </Card>

          <Button
            className="w-full gap-1.5 text-sm"
            onClick={() => router.push(`/admin/tenants/${id}/config`)}
          >
            <Edit2 className="w-4 h-4" />
            Edit Config JSON
          </Button>
        </div>
      </div>
    </div>
  );
}
