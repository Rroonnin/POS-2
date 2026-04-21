"use client";

import { useState } from "react";
import {
  ToggleLeft, Save, Loader2, ShoppingCart, Package,
  Building2, Globe, Star, ChefHat, Monitor, BarChart3,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { DEMO_TENANTS } from "@/lib/mock-data";
import type { Tenant } from "@/lib/types";

const FEATURE_META: Record<string, { label: string; desc: string; icon: React.ElementType; risk: "safe" | "medium" | "high" }> = {
  inventory: { label: "Manajemen Stok", desc: "Tracking stok produk secara real-time", icon: Package, risk: "safe" },
  loyalty_points: { label: "Program Loyalti", desc: "Poin reward untuk pelanggan setia", icon: Star, risk: "safe" },
  multi_outlet: { label: "Multi Outlet", desc: "Kelola beberapa cabang toko", icon: Building2, risk: "medium" },
  online_ordering: { label: "Online Ordering", desc: "Terima pesanan dari platform online", icon: Globe, risk: "medium" },
  reservations: { label: "Reservasi Meja", desc: "Sistem booking meja untuk restoran", icon: ShoppingCart, risk: "safe" },
  kds: { label: "Kitchen Display System", desc: "Tampilan order di dapur (KDS)", icon: Monitor, risk: "medium" },
};

const RISK_BADGE = {
  safe: "bg-success/10 text-success border-success/20",
  medium: "bg-warning/10 text-warning-foreground border-warning/20",
  high: "bg-destructive/10 text-destructive border-destructive/20",
};

export default function FeatureFlagsPage() {
  const [tenants, setTenants] = useState(DEMO_TENANTS);
  const [selectedTenantId, setSelectedTenantId] = useState(DEMO_TENANTS[0].id);
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState<Record<string, boolean>>({});

  const selectedTenant = tenants.find((t) => t.id === selectedTenantId) ?? tenants[0];

  const currentFeatures = { ...selectedTenant.config.features, ...changes };

  const handleToggle = (key: string, val: boolean) => {
    setChanges((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setTenants((prev) => prev.map((t) =>
      t.id === selectedTenantId
        ? { ...t, config: { ...t.config, features: { ...t.config.features, ...changes } } }
        : t
    ));
    setChanges({});
    setSaving(false);
    toast.success(`Feature flags diperbarui untuk ${selectedTenant.name}`);
  };

  const handleDiscard = () => {
    setChanges({});
    toast.info("Perubahan dibatalkan");
  };

  // Toggle all
  const handleEnableAll = () => {
    const allEnabled = Object.keys(FEATURE_META).reduce((acc, key) => ({ ...acc, [key]: true }), {});
    setChanges(allEnabled as Record<string, boolean>);
  };

  const handleDisableAll = () => {
    const allDisabled = Object.keys(FEATURE_META).reduce((acc, key) => ({ ...acc, [key]: false }), {});
    setChanges(allDisabled as Record<string, boolean>);
  };

  const hasChanges = Object.keys(changes).length > 0;

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Feature Flags</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Toggle fitur secara granular per tenant</p>
      </div>

      {/* Tenant selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <p className="text-xs text-muted-foreground mb-1.5">Pilih Tenant</p>
              <Select
                value={selectedTenantId}
                onValueChange={(v) => { setSelectedTenantId(v); setChanges({}); }}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tenants.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      <div className="flex items-center gap-2">
                        <span>{t.name}</span>
                        <Badge variant="outline" className="text-[9px] px-1.5 capitalize">{t.subscription_plan}</Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 mt-4">
              <Button variant="outline" size="sm" className="h-8 text-xs" onClick={handleEnableAll}>
                Aktifkan Semua
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs" onClick={handleDisableAll}>
                Nonaktifkan Semua
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {hasChanges && (
        <div className="flex items-center gap-2.5 p-3 rounded-lg bg-warning/10 border border-warning/20">
          <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
          <p className="text-sm text-warning-foreground flex-1">
            {Object.keys(changes).length} perubahan belum disimpan untuk <strong>{selectedTenant.name}</strong>
          </p>
          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={handleDiscard}>
            Buang
          </Button>
          <Button size="sm" className="h-7 text-xs gap-1" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
            Simpan
          </Button>
        </div>
      )}

      {/* Feature toggles */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <ToggleLeft className="w-4 h-4 text-primary" />
            Fitur untuk: {selectedTenant.name}
          </CardTitle>
          <CardDescription className="text-xs">
            Paket: <span className="capitalize font-medium">{selectedTenant.subscription_plan}</span> —
            Semua perubahan langsung efektif setelah disimpan
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {Object.entries(FEATURE_META).map(([key, meta], i) => {
            const Icon = meta.icon;
            const isEnabled = currentFeatures[key as keyof typeof currentFeatures] ?? false;
            const isChanged = key in changes;

            return (
              <div key={key}>
                {i > 0 && <Separator className="my-1 opacity-50" />}
                <div className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${isChanged ? "bg-primary/5 border border-primary/20" : ""}`}>
                  <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium">{meta.label}</p>
                      <Badge
                        variant="outline"
                        className={`text-[9px] px-1.5 py-0 ${RISK_BADGE[meta.risk]}`}
                      >
                        {meta.risk}
                      </Badge>
                      {isChanged && (
                        <Badge variant="secondary" className="text-[9px] px-1.5 py-0 text-primary">
                          Diubah
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{meta.desc}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-medium ${isEnabled ? "text-success" : "text-muted-foreground"}`}>
                      {isEnabled ? "Aktif" : "Nonaktif"}
                    </span>
                    <Switch
                      checked={isEnabled}
                      onCheckedChange={(v) => handleToggle(key, v)}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Payment methods as feature flags */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Metode Pembayaran</CardTitle>
          <CardDescription className="text-xs">Toggle metode pembayaran yang tersedia di POS</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.entries(selectedTenant.config.payment_methods)
              .filter(([k]) => !k.includes("enabled"))
              .map(([key, val]) => {
                const labels: Record<string, string> = {
                  cash: "Tunai", qris: "QRIS", debit_card: "Kartu Debit",
                  credit_card: "Kartu Kredit", ewallet: "E-Wallet",
                };
                return (
                  <div
                    key={key}
                    className={`flex items-center justify-between p-2.5 rounded-lg border transition-colors ${
                      val ? "border-primary/20 bg-primary/5" : "border-border bg-muted/20"
                    }`}
                  >
                    <span className="text-xs font-medium">{labels[key] ?? key}</span>
                    <Switch
                      checked={val as boolean}
                      onCheckedChange={() => toast.info("Simpan perubahan metode pembayaran...")}
                      className="scale-75"
                    />
                  </div>
                );
              })}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button onClick={handleSave} className="gap-2" disabled={saving || !hasChanges}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Simpan Perubahan
        </Button>
        <Button variant="outline" onClick={handleDiscard} disabled={!hasChanges}>
          Buang Perubahan
        </Button>
      </div>
    </div>
  );
}
