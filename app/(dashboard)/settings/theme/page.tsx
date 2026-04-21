"use client";

import { useState } from "react";
import { Palette, Save, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/lib/stores";

const PRESET_COLORS = [
  { name: "Indigo", primary: "#6366f1", secondary: "#8b5cf6" },
  { name: "Blue", primary: "#3b82f6", secondary: "#06b6d4" },
  { name: "Green", primary: "#10b981", secondary: "#059669" },
  { name: "Orange", primary: "#f97316", secondary: "#ef4444" },
  { name: "Rose", primary: "#f43f5e", secondary: "#ec4899" },
  { name: "Slate", primary: "#475569", secondary: "#64748b" },
];

const FONT_OPTIONS = [
  { value: "Inter", label: "Inter (Modern)" },
  { value: "Geist", label: "Geist (Clean)" },
  { value: "Poppins", label: "Poppins (Friendly)" },
  { value: "Nunito", label: "Nunito (Rounded)" },
  { value: "DM Sans", label: "DM Sans (Professional)" },
];

export default function ThemeSettingsPage() {
  const { tenant, updateTenant } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [primaryColor, setPrimaryColor] = useState(tenant?.config.theme.primary_color ?? "#6366f1");
  const [secondaryColor, setSecondaryColor] = useState(tenant?.config.theme.secondary_color ?? "#8b5cf6");
  const [font, setFont] = useState(tenant?.config.theme.font ?? "Inter");

  const applyPreset = (preset: (typeof PRESET_COLORS)[0]) => {
    setPrimaryColor(preset.primary);
    setSecondaryColor(preset.secondary);
  };

  const handleSave = async () => {
    if (!tenant) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    updateTenant({
      ...tenant,
      config: { ...tenant.config, theme: { ...tenant.config.theme, primary_color: primaryColor, secondary_color: secondaryColor, font } },
    });
    setSaving(false);
    toast.success("Tema berhasil disimpan");
  };

  const handleReset = () => {
    setPrimaryColor("#6366f1");
    setSecondaryColor("#8b5cf6");
    setFont("Inter");
    toast.info("Tema direset ke default");
  };

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Palette className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Tampilan & Tema</h2>
          <p className="text-sm text-muted-foreground">Kustomisasi warna dan branding toko</p>
        </div>
      </div>

      {/* Preset colors */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Preset Warna</CardTitle>
          <CardDescription className="text-xs">Pilih kombinasi warna yang sudah disiapkan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {PRESET_COLORS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => applyPreset(preset)}
                className="flex flex-col items-center gap-1.5 p-2 rounded-lg border border-border hover:border-primary/40 transition-colors group"
              >
                <div className="flex gap-0.5">
                  <div className="w-5 h-5 rounded-full" style={{ backgroundColor: preset.primary }} />
                  <div className="w-5 h-5 rounded-full" style={{ backgroundColor: preset.secondary }} />
                </div>
                <span className="text-[10px] text-muted-foreground group-hover:text-foreground">{preset.name}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Custom colors */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Warna Custom</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Warna Primer</Label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-10 h-10 rounded-lg border border-border cursor-pointer p-0.5 bg-card"
                />
                <Input
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="font-mono text-sm flex-1"
                  maxLength={7}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Warna Sekunder</Label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="w-10 h-10 rounded-lg border border-border cursor-pointer p-0.5 bg-card"
                />
                <Input
                  value={secondaryColor}
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="font-mono text-sm flex-1"
                  maxLength={7}
                />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="p-4 rounded-xl border border-border space-y-2">
            <p className="text-xs text-muted-foreground font-medium mb-2">Preview</p>
            <div className="flex gap-2 flex-wrap">
              <div
                className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: primaryColor }}
              >
                Tombol Primer
              </div>
              <div
                className="px-4 py-2 rounded-lg text-white text-sm font-medium"
                style={{ backgroundColor: secondaryColor }}
              >
                Tombol Sekunder
              </div>
              <div
                className="px-4 py-2 rounded-lg text-sm font-medium border"
                style={{ color: primaryColor, borderColor: primaryColor, backgroundColor: `${primaryColor}18` }}
              >
                Outline
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: primaryColor }} />
              <div className="h-1.5 flex-1 rounded-full" style={{ backgroundColor: `${primaryColor}30` }}>
                <div className="h-full w-2/3 rounded-full" style={{ backgroundColor: primaryColor }} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Font */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Font / Tipografi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1.5">
            <Label className="text-xs">Font Utama</Label>
            <Select value={font} onValueChange={setFont}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_OPTIONS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 p-3 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Preview teks</p>
            <p className="text-lg font-bold">Kafe Nusantara</p>
            <p className="text-sm text-muted-foreground">Sistem POS modern untuk bisnis Anda</p>
          </div>
        </CardContent>
      </Card>

      <Separator />

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} className="gap-2" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Simpan Tema
        </Button>
        <Button variant="outline" onClick={handleReset} className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Reset Default
        </Button>
      </div>
    </div>
  );
}
