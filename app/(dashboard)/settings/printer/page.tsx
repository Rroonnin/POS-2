"use client";

import { useState } from "react";
import { Printer, Save, Loader2, Plus, Trash2, Wifi, Bluetooth, Usb, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/lib/stores";

interface PrinterDevice {
  id: string;
  name: string;
  type: "wifi" | "bluetooth" | "usb";
  address: string;
  port?: string;
  is_default: boolean;
  status: "connected" | "disconnected" | "error";
}

const DEMO_PRINTERS: PrinterDevice[] = [
  { id: "p-001", name: "Epson TM-T82X", type: "wifi", address: "192.168.1.100", port: "9100", is_default: true, status: "connected" },
  { id: "p-002", name: "Cashino PRP-085", type: "bluetooth", address: "AA:BB:CC:DD:EE:FF", is_default: false, status: "disconnected" },
];

const CONNECTION_ICON = { wifi: Wifi, bluetooth: Bluetooth, usb: Usb };
const STATUS_CONFIG = {
  connected: { label: "Terhubung", className: "badge-success", icon: CheckCircle2 },
  disconnected: { label: "Terputus", className: "badge-warning", icon: AlertCircle },
  error: { label: "Error", className: "badge-destructive", icon: AlertCircle },
};

export default function PrinterSettingsPage() {
  const { tenant, updateTenant } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [printers, setPrinters] = useState<PrinterDevice[]>(DEMO_PRINTERS);
  const [autoPrint, setAutoPrint] = useState(tenant?.config.printer.auto_print_receipt ?? true);
  const [autoKitchen, setAutoKitchen] = useState(tenant?.config.printer.auto_print_kitchen ?? false);
  const [paperSize, setPaperSize] = useState(tenant?.config.printer.paper_size ?? "80mm");
  const [showAdd, setShowAdd] = useState(false);
  const [newPrinter, setNewPrinter] = useState({ name: "", type: "wifi" as const, address: "", port: "9100" });

  const handleSetDefault = (id: string) => {
    setPrinters((prev) => prev.map((p) => ({ ...p, is_default: p.id === id })));
    toast.success("Printer default diperbarui");
  };

  const handleDelete = (id: string) => {
    setPrinters((prev) => prev.filter((p) => p.id !== id));
    toast.success("Printer dihapus");
  };

  const handleTestPrint = (name: string) => {
    toast.info(`Mengirim test print ke ${name}...`);
    setTimeout(() => toast.success("Test print berhasil!"), 1500);
  };

  const handleAddPrinter = () => {
    if (!newPrinter.name || !newPrinter.address) {
      toast.error("Isi nama dan alamat printer");
      return;
    }
    setPrinters((prev) => [
      ...prev,
      { ...newPrinter, id: `p-${Date.now()}`, is_default: false, status: "disconnected" },
    ]);
    setNewPrinter({ name: "", type: "wifi", address: "", port: "9100" });
    setShowAdd(false);
    toast.success("Printer ditambahkan");
  };

  const handleSave = async () => {
    if (!tenant) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    updateTenant({
      ...tenant,
      config: {
        ...tenant.config,
        printer: {
          ...tenant.config.printer,
          auto_print_receipt: autoPrint,
          auto_print_kitchen: autoKitchen,
          paper_size: paperSize as "58mm" | "80mm",
          default_printer_id: printers.find((p) => p.is_default)?.id ?? "",
        },
      },
    });
    setSaving(false);
    toast.success("Pengaturan printer disimpan");
  };

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Printer className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Setup Printer Thermal</h2>
          <p className="text-sm text-muted-foreground">Kelola printer untuk cetak struk & order</p>
        </div>
      </div>

      {/* Printer list */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Printer Terdaftar</CardTitle>
            <Button size="sm" variant="outline" className="gap-1.5 text-xs h-7" onClick={() => setShowAdd(!showAdd)}>
              <Plus className="w-3 h-3" />
              Tambah
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {printers.map((printer) => {
            const ConnIcon = CONNECTION_ICON[printer.type];
            const statusCfg = STATUS_CONFIG[printer.status];
            const StatusIcon = statusCfg.icon;
            return (
              <div key={printer.id} className="flex items-start gap-3 p-3 rounded-xl border border-border bg-muted/30">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Printer className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm">{printer.name}</p>
                    {printer.is_default && (
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Default</Badge>
                    )}
                    <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${statusCfg.className}`}>
                      <StatusIcon className="w-2.5 h-2.5" />
                      {statusCfg.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                    <ConnIcon className="w-3 h-3" />
                    <span className="font-mono">{printer.address}{printer.port ? `:${printer.port}` : ""}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => handleTestPrint(printer.name)}>
                    Test
                  </Button>
                  {!printer.is_default && (
                    <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => handleSetDefault(printer.id)}>
                      Default
                    </Button>
                  )}
                  <Button
                    variant="ghost" size="icon"
                    className="w-7 h-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(printer.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}

          {showAdd && (
            <div className="p-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 space-y-3">
              <p className="text-xs font-semibold text-primary">Tambah Printer Baru</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="col-span-2 space-y-1">
                  <Label className="text-xs">Nama Printer</Label>
                  <Input
                    placeholder="Epson TM-T82X"
                    value={newPrinter.name}
                    onChange={(e) => setNewPrinter((p) => ({ ...p, name: e.target.value }))}
                    className="text-sm h-8"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Tipe Koneksi</Label>
                  <Select
                    value={newPrinter.type}
                    onValueChange={(v) => setNewPrinter((p) => ({ ...p, type: v as "wifi" | "bluetooth" | "usb" }))}
                  >
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="wifi">WiFi / Network</SelectItem>
                      <SelectItem value="bluetooth">Bluetooth</SelectItem>
                      <SelectItem value="usb">USB</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">{newPrinter.type === "wifi" ? "IP Address" : "Alamat"}</Label>
                  <Input
                    placeholder={newPrinter.type === "wifi" ? "192.168.1.100" : "AA:BB:CC:DD"}
                    value={newPrinter.address}
                    onChange={(e) => setNewPrinter((p) => ({ ...p, address: e.target.value }))}
                    className="font-mono text-xs h-8"
                  />
                </div>
                {newPrinter.type === "wifi" && (
                  <div className="space-y-1">
                    <Label className="text-xs">Port</Label>
                    <Input
                      placeholder="9100"
                      value={newPrinter.port}
                      onChange={(e) => setNewPrinter((p) => ({ ...p, port: e.target.value }))}
                      className="font-mono text-xs h-8"
                    />
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Button size="sm" className="gap-1 text-xs h-7" onClick={handleAddPrinter}>
                  <Plus className="w-3 h-3" />Tambah
                </Button>
                <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => setShowAdd(false)}>
                  Batal
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Print settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Pengaturan Cetak Otomatis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <Label>Cetak Struk Otomatis</Label>
              <p className="text-xs text-muted-foreground">Langsung cetak setelah transaksi selesai</p>
            </div>
            <Switch checked={autoPrint} onCheckedChange={setAutoPrint} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label>Cetak Order Dapur</Label>
              <p className="text-xs text-muted-foreground">Kirim order ke printer dapur/kitchen</p>
            </div>
            <Switch checked={autoKitchen} onCheckedChange={setAutoKitchen} />
          </div>
          <Separator />
          <div className="space-y-1.5">
            <Label className="text-xs">Ukuran Kertas</Label>
            <Select value={paperSize} onValueChange={setPaperSize}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="58mm">58mm</SelectItem>
                <SelectItem value="80mm">80mm</SelectItem>
              </SelectContent>
            </Select>
          </div>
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
