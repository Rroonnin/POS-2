"use client";

import { useState } from "react";
import { Star, Save, Loader2, Gift, TrendingUp, Users, Calculator } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/lib/stores";
import { formatCurrency } from "@/lib/format";

export default function LoyaltySettingsPage() {
  const { tenant, updateTenant } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const config = tenant?.config;

  const [enabled, setEnabled] = useState(config?.features.loyalty_points ?? true);
  const [pointsPerRupiah, setPointsPerRupiah] = useState(String(config?.loyalty.points_per_rupiah ?? 1));
  const [rupiahPerPoint, setRupiahPerPoint] = useState(String(config?.loyalty.rupiah_per_point ?? 100));
  const [minimumRedeem, setMinimumRedeem] = useState(String(config?.loyalty.minimum_redeem ?? 1000));
  const [expiryDays, setExpiryDays] = useState("365");
  const [birthdayBonus, setBirthdayBonus] = useState(true);
  const [referralBonus, setReferralBonus] = useState(false);

  // Simulation
  const simAmount = 150000;
  const simPoints = Math.floor(simAmount * Number(pointsPerRupiah));
  const simValue = simPoints * Number(rupiahPerPoint);

  const handleSave = async () => {
    if (!tenant) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    updateTenant({
      ...tenant,
      config: {
        ...tenant.config,
        features: { ...tenant.config.features, loyalty_points: enabled },
        loyalty: {
          points_per_rupiah: Number(pointsPerRupiah),
          rupiah_per_point: Number(rupiahPerPoint),
          minimum_redeem: Number(minimumRedeem),
        },
      },
    });
    setSaving(false);
    toast.success("Program loyalti disimpan");
  };

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Star className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Program Loyalti</h2>
          <p className="text-sm text-muted-foreground">Kelola poin reward untuk pelanggan setia</p>
        </div>
      </div>

      {/* Enable/Disable */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Gift className="w-4 h-4 text-primary" />
              </div>
              <div>
                <Label>Aktifkan Program Loyalti</Label>
                <p className="text-xs text-muted-foreground mt-0.5">Pelanggan dapat mengumpulkan dan menukar poin</p>
              </div>
            </div>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>
        </CardContent>
      </Card>

      {enabled && (
        <>
          {/* Point rules */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Aturan Pengumpulan Poin
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs">Poin per Rp1</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.1"
                    value={pointsPerRupiah}
                    onChange={(e) => setPointsPerRupiah(e.target.value)}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Setiap Rp1.000 = {Math.floor(1000 * Number(pointsPerRupiah))} poin
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Nilai 1 Poin (Rp)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={rupiahPerPoint}
                    onChange={(e) => setRupiahPerPoint(e.target.value)}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    1 poin = {formatCurrency(Number(rupiahPerPoint))}
                  </p>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Minimum Penukaran (Rp)</Label>
                <Input
                  type="number"
                  min="0"
                  value={minimumRedeem}
                  onChange={(e) => setMinimumRedeem(e.target.value)}
                />
                <p className="text-[10px] text-muted-foreground">
                  Minimal poin yang dapat ditukar = {formatCurrency(Number(minimumRedeem))} nilai belanja
                </p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Masa Berlaku Poin (hari)</Label>
                <Input
                  type="number"
                  min="0"
                  value={expiryDays}
                  onChange={(e) => setExpiryDays(e.target.value)}
                />
                <p className="text-[10px] text-muted-foreground">
                  0 = tidak ada batas waktu
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Simulation */}
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calculator className="w-4 h-4 text-primary" />
                Simulasi Perhitungan
              </CardTitle>
              <CardDescription className="text-xs">
                Contoh untuk transaksi {formatCurrency(simAmount)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-background rounded-lg p-3">
                  <p className="text-lg font-bold text-primary">{simPoints}</p>
                  <p className="text-[10px] text-muted-foreground">Poin didapat</p>
                </div>
                <div className="bg-background rounded-lg p-3">
                  <p className="text-lg font-bold text-success">{formatCurrency(simValue)}</p>
                  <p className="text-[10px] text-muted-foreground">Nilai poin</p>
                </div>
                <div className="bg-background rounded-lg p-3">
                  <p className="text-lg font-bold text-foreground">{expiryDays === "0" ? "∞" : expiryDays}</p>
                  <p className="text-[10px] text-muted-foreground">Hari berlaku</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bonus programs */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                Program Bonus
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <Label>Bonus Ulang Tahun</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">Poin double di hari ulang tahun pelanggan</p>
                </div>
                <Switch checked={birthdayBonus} onCheckedChange={setBirthdayBonus} />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <Label>Bonus Referral</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">Poin bonus untuk pelanggan yang mengajak teman</p>
                </div>
                <Switch checked={referralBonus} onCheckedChange={setReferralBonus} />
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <Separator />
      <Button onClick={handleSave} className="gap-2" disabled={saving}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Simpan Program Loyalti
      </Button>
    </div>
  );
}
