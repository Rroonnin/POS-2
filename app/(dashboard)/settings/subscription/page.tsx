"use client";

import { Crown, Check, Zap, Star, Building2, ArrowRight, Calendar, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/lib/stores";
import { SUBSCRIPTION_PLANS } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/format";

const PLAN_ICONS: Record<string, React.ElementType> = {
  trial: Zap,
  basic: Star,
  pro: Crown,
  enterprise: Building2,
};

const PLAN_COLORS: Record<string, string> = {
  trial: "text-muted-foreground",
  basic: "text-blue-500",
  pro: "text-primary",
  enterprise: "text-amber-500",
};

export default function SubscriptionPage() {
  const { tenant } = useAuthStore();
  const currentPlan = tenant?.subscription_plan ?? "trial";
  const expiresAt = tenant?.subscription_expires_at ?? "";

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Crown className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Paket Langganan</h2>
          <p className="text-sm text-muted-foreground">Kelola paket dan pembayaran Anda</p>
        </div>
      </div>

      {/* Current plan */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Paket Aktif</span>
                <Badge className="bg-success/15 text-success border-0 text-xs">Aktif</Badge>
              </div>
              <div className="flex items-center gap-2">
                {(() => {
                  const Icon = PLAN_ICONS[currentPlan] ?? Zap;
                  return <Icon className={`w-5 h-5 ${PLAN_COLORS[currentPlan]}`} />;
                })()}
                <span className="text-2xl font-bold capitalize">{currentPlan}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Berlaku hingga {formatDate(expiresAt)}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">
                {formatCurrency(SUBSCRIPTION_PLANS.find(p => p.id === currentPlan)?.price ?? 0)}
              </p>
              <p className="text-xs text-muted-foreground">/ bulan</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plan comparison */}
      <div className="space-y-3">
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Pilih Paket</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const Icon = PLAN_ICONS[plan.id] ?? Zap;
            const isCurrent = plan.id === currentPlan;
            const isPopular = plan.id === "pro";

            return (
              <Card key={plan.id} className={`relative ${isCurrent ? "border-primary/50 shadow-sm" : ""} ${isPopular ? "border-primary/30" : ""}`}>
                {isPopular && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground text-[10px] px-2.5">Paling Populer</Badge>
                  </div>
                )}
                <CardHeader className="pb-2 pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className={`w-4 h-4 ${PLAN_COLORS[plan.id]}`} />
                      <CardTitle className="text-sm">{plan.name}</CardTitle>
                    </div>
                    {isCurrent && <Badge variant="secondary" className="text-[10px]">Aktif</Badge>}
                  </div>
                  <div className="flex items-end gap-1 mt-1">
                    <span className="text-2xl font-bold">
                      {plan.price === 0 ? "Gratis" : formatCurrency(plan.price)}
                    </span>
                    {plan.price > 0 && <span className="text-xs text-muted-foreground mb-0.5">/{plan.period}</span>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ul className="space-y-1.5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs">
                        <Check className="w-3.5 h-3.5 text-success mt-0.5 shrink-0" />
                        <span className="text-muted-foreground">{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    size="sm"
                    variant={isCurrent ? "outline" : "default"}
                    className="w-full gap-1.5 text-xs"
                    disabled={isCurrent}
                    onClick={() => toast.success(`Upgrade ke ${plan.name} berhasil!`)}
                  >
                    {isCurrent ? "Paket Aktif" : `Pilih ${plan.name}`}
                    {!isCurrent && <ArrowRight className="w-3 h-3" />}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Billing */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-primary" />
            Riwayat Pembayaran
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            {[
              { date: "1 Apr 2026", plan: "Pro", amount: 199000, status: "Lunas" },
              { date: "1 Mar 2026", plan: "Pro", amount: 199000, status: "Lunas" },
              { date: "1 Feb 2026", plan: "Basic", amount: 99000, status: "Lunas" },
            ].map((b, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                <div>
                  <p className="font-medium">{b.plan}</p>
                  <p className="text-xs text-muted-foreground">{b.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(b.amount)}</p>
                  <Badge variant="secondary" className="text-[10px] text-success">{b.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
