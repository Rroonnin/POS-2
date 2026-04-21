"use client";

import { useState } from "react";
import { CreditCard, Save, Loader2, Banknote, QrCode, Wallet, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/stores";

const METHODS = [
  { key: "cash", label: "Tunai", desc: "Pembayaran uang tunai", icon: Banknote, always: true },
  { key: "qris", label: "QRIS", desc: "Quick Response Code Indonesian Standard", icon: QrCode, always: false },
  { key: "debit_card", label: "Kartu Debit", desc: "EDC / mesin gesek debit", icon: CreditCard, always: false },
  { key: "credit_card", label: "Kartu Kredit", desc: "EDC / mesin gesek kredit", icon: CreditCard, always: false },
  { key: "ewallet", label: "E-Wallet", desc: "GoPay, OVO, DANA, ShopeePay", icon: Wallet, always: false },
  { key: "transfer", label: "Transfer Bank", desc: "Transfer manual via ATM/iBanking", icon: Smartphone, always: false },
] as const;

export default function PaymentSettingsPage() {
  const { tenant, updateTenant } = useAuthStore();
  const pm = tenant?.config.payment_methods;
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    cash: pm?.cash ?? true,
    qris: pm?.qris ?? false,
    debit_card: pm?.debit_card ?? false,
    credit_card: pm?.credit_card ?? false,
    ewallet: pm?.ewallet ?? false,
    transfer: false,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!tenant) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    updateTenant({
      ...tenant,
      config: {
        ...tenant.config,
        payment_methods: {
          ...tenant.config.payment_methods,
          cash: enabled.cash,
          qris: enabled.qris,
          debit_card: enabled.debit_card,
          credit_card: enabled.credit_card,
          ewallet: enabled.ewallet,
        },
      },
    });
    setSaving(false);
    toast.success("Metode pembayaran diperbarui");
  };

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Metode Pembayaran</h2>
          <p className="text-sm text-muted-foreground">Aktifkan metode pembayaran yang tersedia di POS</p>
        </div>
      </div>

      <div className="space-y-3">
        {METHODS.map(({ key, label, desc, icon: Icon, always }) => (
          <Card key={key}>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{label}</p>
                    {always && <Badge variant="secondary" className="text-[10px]">Selalu aktif</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
                <Switch
                  checked={enabled[key] ?? false}
                  disabled={always}
                  onCheckedChange={(v) => setEnabled((prev) => ({ ...prev, [key]: v }))}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button onClick={handleSave} className="gap-2" disabled={saving}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Simpan Perubahan
      </Button>
    </div>
  );
}
