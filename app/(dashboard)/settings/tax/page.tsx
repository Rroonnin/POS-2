"use client";

import { useState } from "react";
import { Percent, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useAuthStore } from "@/lib/stores";

export default function TaxSettingsPage() {
  const { tenant, updateTenant } = useAuthStore();
  const pos = tenant?.config.pos;
  const [tax, setTax] = useState(String(pos?.default_tax_percent ?? 11));
  const [service, setService] = useState(String(pos?.service_charge_percent ?? 0));
  const [enableTax, setEnableTax] = useState(true);
  const [enableService, setEnableService] = useState((pos?.service_charge_percent ?? 0) > 0);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!tenant) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    updateTenant({
      ...tenant,
      config: {
        ...tenant.config,
        pos: {
          ...tenant.config.pos,
          default_tax_percent: enableTax ? Number(tax) : 0,
          service_charge_percent: enableService ? Number(service) : 0,
        },
      },
    });
    setSaving(false);
    toast.success("Pengaturan pajak disimpan");
  };

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Percent className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Pajak & Biaya</h2>
          <p className="text-sm text-muted-foreground">Konfigurasi pajak dan service charge</p>
        </div>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">Pajak (PPN)</CardTitle>
                <CardDescription className="text-xs">Pajak Pertambahan Nilai</CardDescription>
              </div>
              <Switch checked={enableTax} onCheckedChange={setEnableTax} />
            </div>
          </CardHeader>
          {enableTax && (
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 space-y-1">
                  <Label>Persentase Pajak (%)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={tax}
                    onChange={(e) => setTax(e.target.value)}
                    className="w-32"
                  />
                </div>
                <div className="pt-6 text-sm text-muted-foreground">
                  Contoh: untuk Rp 100.000 → pajak Rp {Math.round(100000 * Number(tax) / 100).toLocaleString("id")}
                </div>
              </div>
            </CardContent>
          )}
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm">Service Charge</CardTitle>
                <CardDescription className="text-xs">Biaya layanan tambahan</CardDescription>
              </div>
              <Switch checked={enableService} onCheckedChange={setEnableService} />
            </div>
          </CardHeader>
          {enableService && (
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 space-y-1">
                  <Label>Persentase Service (%)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-32"
                  />
                </div>
                <div className="pt-6 text-sm text-muted-foreground">
                  Contoh: untuk Rp 100.000 → service Rp {Math.round(100000 * Number(service) / 100).toLocaleString("id")}
                </div>
              </div>
            </CardContent>
          )}
        </Card>

        <Button onClick={handleSave} className="gap-2" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Simpan Perubahan
        </Button>
      </div>
    </div>
  );
}
