"use client";

import { useState } from "react";
import { Receipt, Save, Loader2, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/lib/stores";

export default function ReceiptSettingsPage() {
  const { tenant, updateTenant } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const config = tenant?.config;

  const [header, setHeader] = useState(config?.pos.receipt_header ?? "");
  const [footer, setFooter] = useState(config?.pos.receipt_footer ?? "Terima kasih telah berbelanja!");
  const [showLogo, setShowLogo] = useState(true);
  const [showAddress, setShowAddress] = useState(true);
  const [showTax, setShowTax] = useState(true);
  const [showBarcode, setShowBarcode] = useState(false);
  const [paperSize, setPaperSize] = useState(config?.printer.paper_size ?? "80mm");
  const [copies, setCopies] = useState(String(config?.printer.copies ?? 1));
  const [preview, setPreview] = useState(false);

  const handleSave = async () => {
    if (!tenant) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    updateTenant({
      ...tenant,
      config: {
        ...tenant.config,
        pos: { ...tenant.config.pos, receipt_header: header, receipt_footer: footer },
        printer: { ...tenant.config.printer, paper_size: paperSize as "58mm" | "80mm", copies: Number(copies) },
      },
    });
    setSaving(false);
    toast.success("Pengaturan struk disimpan");
  };

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Receipt className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Template Struk</h2>
            <p className="text-sm text-muted-foreground">Kustomisasi tampilan struk cetak</p>
          </div>
        </div>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setPreview(!preview)}>
          <Eye className="w-3.5 h-3.5" />
          {preview ? "Sembunyikan" : "Preview"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Settings */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Konten Struk</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Header / Pesan Atas</Label>
                <Textarea
                  rows={2}
                  placeholder="Contoh: Selamat datang di toko kami!"
                  value={header}
                  onChange={(e) => setHeader(e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Footer / Pesan Bawah</Label>
                <Textarea
                  rows={2}
                  placeholder="Terima kasih telah berbelanja!"
                  value={footer}
                  onChange={(e) => setFooter(e.target.value)}
                  className="text-sm"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Informasi yang Ditampilkan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "Logo Toko", value: showLogo, set: setShowLogo },
                { label: "Alamat Toko", value: showAddress, set: setShowAddress },
                { label: "Detail Pajak", value: showTax, set: setShowTax },
                { label: "Barcode Transaksi", value: showBarcode, set: setShowBarcode },
              ].map(({ label, value, set }) => (
                <div key={label} className="flex items-center justify-between">
                  <Label className="text-sm font-normal cursor-pointer">{label}</Label>
                  <Switch checked={value} onCheckedChange={set} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Pengaturan Cetak</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Ukuran Kertas</Label>
                <Select value={paperSize} onValueChange={setPaperSize}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="58mm">58mm (Standar)</SelectItem>
                    <SelectItem value="80mm">80mm (Lebar)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Jumlah Salinan</Label>
                <Select value={copies} onValueChange={setCopies}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 lembar</SelectItem>
                    <SelectItem value="2">2 lembar</SelectItem>
                    <SelectItem value="3">3 lembar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Receipt Preview */}
        {preview && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Preview Struk</p>
            <div
              className="bg-white text-black rounded-xl border shadow-sm p-4 font-mono text-xs space-y-1.5"
              style={{ width: paperSize === "80mm" ? "280px" : "210px", fontSize: "10px" }}
            >
              {showLogo && (
                <div className="text-center mb-2">
                  <div className="w-10 h-10 rounded-full bg-gray-100 mx-auto flex items-center justify-center mb-1">
                    <Receipt className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
              )}
              <p className="text-center font-bold text-sm">{config?.business.name ?? "Nama Toko"}</p>
              {showAddress && (
                <p className="text-center text-gray-500 text-[9px]">{config?.business.address ?? "Alamat toko"}</p>
              )}
              {header && <p className="text-center text-gray-600 italic text-[9px]">{header}</p>}
              <div className="border-t border-dashed border-gray-300 my-1" />
              <div className="flex justify-between"><span>ORD-240420-1001</span></div>
              <div className="flex justify-between"><span>Kasir: Admin</span></div>
              <div className="border-t border-dashed border-gray-300 my-1" />
              <div className="flex justify-between"><span>Kopi Hitam x2</span><span>Rp36.000</span></div>
              <div className="flex justify-between text-[9px] text-gray-500 pl-2">
                <span>Regular, Panas</span>
              </div>
              <div className="flex justify-between"><span>Nasi Goreng x1</span><span>Rp45.000</span></div>
              <div className="border-t border-dashed border-gray-300 my-1" />
              <div className="flex justify-between"><span>Subtotal</span><span>Rp81.000</span></div>
              {showTax && (
                <>
                  <div className="flex justify-between text-gray-500"><span>Pajak 11%</span><span>Rp8.910</span></div>
                  <div className="flex justify-between text-gray-500"><span>Service</span><span>Rp4.050</span></div>
                </>
              )}
              <div className="flex justify-between font-bold text-sm border-t border-dashed border-gray-300 pt-1">
                <span>TOTAL</span><span>Rp93.960</span>
              </div>
              <div className="flex justify-between text-gray-500 text-[9px]">
                <span>Tunai</span><span>Rp100.000</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Kembalian</span><span>Rp6.040</span>
              </div>
              <div className="border-t border-dashed border-gray-300 my-1" />
              <p className="text-center text-gray-500 text-[9px]">{footer}</p>
              {showBarcode && (
                <div className="mt-1 flex justify-center">
                  <div className="w-24 h-8 bg-gray-200 rounded text-[8px] flex items-center justify-center text-gray-400">BARCODE</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <Separator />
      <Button onClick={handleSave} className="gap-2" disabled={saving}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Simpan Pengaturan
      </Button>
    </div>
  );
}
