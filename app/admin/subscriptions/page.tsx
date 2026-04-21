"use client";

import { useState } from "react";
import {
  CreditCard, TrendingUp, DollarSign, Users,
  CheckCircle2, XCircle, Clock, Crown, ChevronUp, ChevronDown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DEMO_TENANTS, SUBSCRIPTION_PLANS } from "@/lib/mock-data";
import { formatCurrency, formatDate, SUBSCRIPTION_PLAN_LABELS } from "@/lib/format";
import type { SubscriptionStatus, SubscriptionPlan } from "@/lib/types";

const STATUS_CONFIG: Record<SubscriptionStatus, { label: string; className: string }> = {
  active: { label: "Aktif", className: "badge-success" },
  trial: { label: "Trial", className: "badge-info" },
  expired: { label: "Expired", className: "badge-destructive" },
  cancelled: { label: "Cancelled", className: "badge-warning" },
};

const PLAN_COLORS: Record<SubscriptionPlan, string> = {
  trial: "text-muted-foreground",
  basic: "text-blue-500",
  pro: "text-primary",
  enterprise: "text-amber-500",
};

export default function AdminSubscriptionsPage() {
  const [planFilter, setPlanFilter] = useState("all");

  const filtered = DEMO_TENANTS.filter((t) => planFilter === "all" || t.subscription_plan === planFilter);

  // MRR by plan
  const mrrByPlan = SUBSCRIPTION_PLANS.map((plan) => ({
    ...plan,
    count: DEMO_TENANTS.filter((t) => t.subscription_plan === plan.id && t.subscription_status === "active").length,
    mrr: DEMO_TENANTS.filter((t) => t.subscription_plan === plan.id && t.subscription_status === "active").length * plan.price,
  }));

  const totalMrr = mrrByPlan.reduce((s, p) => s + p.mrr, 0);
  const totalActive = DEMO_TENANTS.filter((t) => t.subscription_status === "active").length;
  const totalTrial = DEMO_TENANTS.filter((t) => t.subscription_status === "trial").length;
  const churnCount = DEMO_TENANTS.filter((t) => t.subscription_status === "expired" || t.subscription_status === "cancelled").length;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Manajemen Langganan</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Monitor pendapatan dan status berlangganan</p>
      </div>

      {/* MRR and stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            label: "MRR (Est.)",
            value: formatCurrency(totalMrr),
            change: "+12.5%",
            positive: true,
            icon: DollarSign,
            color: "text-success",
          },
          {
            label: "Pelanggan Aktif",
            value: String(totalActive),
            change: "+2 bulan ini",
            positive: true,
            icon: Users,
            color: "text-primary",
          },
          {
            label: "Trial Aktif",
            value: String(totalTrial),
            change: `Konversi est. 60%`,
            positive: true,
            icon: Clock,
            color: "text-info",
          },
          {
            label: "Churn",
            value: String(churnCount),
            change: "-1 dari bulan lalu",
            positive: false,
            icon: TrendingUp,
            color: "text-destructive",
          },
        ].map(({ label, value, change, positive, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">{label}</span>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
              <p className={`text-[10px] mt-1 flex items-center gap-0.5 ${positive ? "text-success" : "text-destructive"}`}>
                {positive ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                {change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* MRR by plan */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {mrrByPlan.map((plan) => (
          <Card key={plan.id} className="relative overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-center gap-1.5 mb-2">
                <Crown className={`w-4 h-4 ${PLAN_COLORS[plan.id as SubscriptionPlan]}`} />
                <span className="text-sm font-semibold">{plan.name}</span>
              </div>
              <p className="text-lg font-bold">{formatCurrency(plan.mrr)}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{plan.count} pelanggan aktif</p>
              <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full"
                  style={{ width: totalMrr > 0 ? `${(plan.mrr / totalMrr) * 100}%` : "0%" }}
                />
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                {totalMrr > 0 ? ((plan.mrr / totalMrr) * 100).toFixed(1) : 0}% dari total MRR
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Subscriptions table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-sm">Daftar Langganan</CardTitle>
            <Select value={planFilter} onValueChange={setPlanFilter}>
              <SelectTrigger className="w-36 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Paket</SelectItem>
                <SelectItem value="trial">Trial</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="pro">Pro</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {["Tenant", "Paket", "Status", "Harga/Bln", "Berlaku Hingga", "Aksi"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((tenant) => {
                  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === tenant.subscription_plan);
                  const statusCfg = STATUS_CONFIG[tenant.subscription_status];
                  return (
                    <tr key={tenant.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                            <span className="text-[10px] font-bold text-primary">{tenant.name[0]}</span>
                          </div>
                          <p className="font-medium text-sm">{tenant.name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold text-xs flex items-center gap-1 ${PLAN_COLORS[tenant.subscription_plan]}`}>
                          <Crown className="w-3 h-3" />
                          {SUBSCRIPTION_PLAN_LABELS[tenant.subscription_plan]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full ${statusCfg.className}`}>
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-sm">
                        {plan?.price ? formatCurrency(plan.price) : "Gratis"}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDate(tenant.subscription_expires_at)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button variant="outline" size="sm" className="h-6 text-[10px] px-2">
                            Upgrade
                          </Button>
                          <Button variant="ghost" size="sm" className="h-6 text-[10px] px-2 text-destructive hover:text-destructive">
                            Cancel
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
