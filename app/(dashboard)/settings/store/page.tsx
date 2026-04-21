"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Store, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/lib/stores";

const schema = z.object({
  name: z.string().min(2),
  address: z.string(),
  phone: z.string(),
  email: z.string().email().or(z.literal("")),
  npwp: z.string(),
  timezone: z.string(),
  currency: z.string(),
});
type FormData = z.infer<typeof schema>;

export default function StoreSettingsPage() {
  const { tenant, updateTenant } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const config = tenant?.config;

  const { register, handleSubmit } = useForm<FormData>({
    defaultValues: {
      name: config?.business.name ?? "",
      address: config?.business.address ?? "",
      phone: config?.business.phone ?? "",
      email: config?.business.email ?? "",
      npwp: config?.business.npwp ?? "",
      timezone: config?.business.timezone ?? "Asia/Jakarta",
      currency: config?.business.currency ?? "IDR",
    },
  });

  const onSubmit = async (data: FormData) => {
    if (!tenant) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    updateTenant({ ...tenant, config: { ...tenant.config, business: { ...tenant.config.business, ...data } } });
    setSaving(false);
    toast.success("Pengaturan toko disimpan");
  };

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Store className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Info Toko</h2>
          <p className="text-sm text-muted-foreground">Informasi dasar bisnis Anda</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Identitas Bisnis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Nama Toko / Bisnis</Label>
              <Input {...register("name")} />
            </div>
            <div className="space-y-1.5">
              <Label>Alamat Lengkap</Label>
              <Textarea rows={3} {...register("address")} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>No. Telepon</Label>
                <Input type="tel" {...register("phone")} />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" {...register("email")} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>NPWP</Label>
              <Input placeholder="00.000.000.0-000.000" {...register("npwp")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Lokalisasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Zona Waktu</Label>
                <Input {...register("timezone")} />
              </div>
              <div className="space-y-1.5">
                <Label>Mata Uang</Label>
                <Input {...register("currency")} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="gap-2" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Simpan Perubahan
        </Button>
      </form>
    </div>
  );
}
