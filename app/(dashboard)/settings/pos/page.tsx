"use client";

import { useState } from "react";
import { Monitor, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/lib/stores";

export default function PosSettingsPage() {
  const { tenant, updateTenant } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const pos = tenant?.config.pos;

  const [enableTable, setEnableTable] = useState(pos?.enable_table_management ?? true);
  const [enableCustomer, setEnableCustomer] = useState(pos?.enable_customer_display ?? false);
  const [enableKitchen, setEnableKitchen] = useState(false);
  const [defaultType, setDefaultType] = useState(pos?.default_order_type ?? "dine_in");
  const [openDrawer, setOpenDrawer] = useState(true);
  const [requireCustomer, setRequireCustomer] = useState(false);
  const [soundFeedback, setSoundFeedback] = useState(true);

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
          enable_table_management: enableTable,
          enable_customer_display: enableCustomer,
          default_order_type: defaultType as "dine_in" | "take_away" | "delivery",
        },
      },
    });
    setSaving(false);
    toast.success("Pengaturan POS disimpan");
  };

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Monitor className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Pengaturan Layar POS</h2>
          <p className="text-sm text-muted-foreground">Konfigurasi tampilan dan perilaku kasir</p>
        </div>
      </div>

      {/* Default order type */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Tipe Pesanan Default</CardTitle>
          <CardDescription className="text-xs">Dipilih otomatis saat kasir membuka transaksi baru</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={defaultType} onValueChange={setDefaultType}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dine_in">Dine In</SelectItem>
              <SelectItem value="take_away">Take Away</SelectItem>
              <SelectItem value="delivery">Delivery</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Feature toggles */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Fitur Layar Kasir</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            {
              label: "Manajemen Meja",
              desc: "Kasir dapat memilih nomor meja saat transaksi",
              value: enableTable,
              set: setEnableTable,
            },
            {
              label: "Customer Display",
              desc: "Tampilkan total harga di layar pelanggan",
              value: enableCustomer,
              set: setEnableCustomer,
            },
            {
              label: "Mode Kitchen Display",
              desc: "Kirim order ke layar dapur secara otomatis",
              value: enableKitchen,
              set: setEnableKitchen,
            },
            {
              label: "Buka Laci Kasir Otomatis",
              desc: "Laci kas terbuka setelah transaksi tunai selesai",
              value: openDrawer,
              set: setOpenDrawer,
            },
            {
              label: "Wajib Input Pelanggan",
              desc: "Kasir harus mengisi nama pelanggan sebelum checkout",
              value: requireCustomer,
              set: setRequireCustomer,
            },
            {
              label: "Suara Feedback",
              desc: "Efek suara saat produk ditambahkan ke keranjang",
              value: soundFeedback,
              set: setSoundFeedback,
            },
          ].map(({ label, desc, value, set }) => (
            <div key={label} className="flex items-center justify-between py-1">
              <div>
                <Label className="font-medium">{label}</Label>
                <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
              </div>
              <Switch checked={value} onCheckedChange={set} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Separator />
      <Button onClick={handleSave} className="gap-2" disabled={saving}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Simpan Pengaturan
      </Button>
    </div>
  );
}
