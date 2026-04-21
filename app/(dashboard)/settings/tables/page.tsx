"use client";

import { useState } from "react";
import { Grid3X3, Plus, Trash2, Save, Loader2, Edit2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/lib/stores";

interface TableItem {
  id: string;
  number: string;
  capacity: number;
  section: string;
  status: "available" | "occupied" | "reserved";
}

const DEMO_TABLES: TableItem[] = [
  { id: "t-01", number: "1", capacity: 2, section: "Indoor", status: "available" },
  { id: "t-02", number: "2", capacity: 4, section: "Indoor", status: "occupied" },
  { id: "t-03", number: "3", capacity: 4, section: "Indoor", status: "available" },
  { id: "t-04", number: "4", capacity: 6, section: "Indoor", status: "reserved" },
  { id: "t-05", number: "5", capacity: 2, section: "Outdoor", status: "available" },
  { id: "t-06", number: "6", capacity: 4, section: "Outdoor", status: "occupied" },
  { id: "t-07", number: "VIP 1", capacity: 8, section: "VIP Room", status: "available" },
  { id: "t-08", number: "VIP 2", capacity: 10, section: "VIP Room", status: "reserved" },
];

const STATUS_STYLE = {
  available: "bg-success/10 text-success border-success/20",
  occupied: "bg-destructive/10 text-destructive border-destructive/20",
  reserved: "bg-warning/10 text-warning-foreground border-warning/20",
};

const STATUS_LABEL = { available: "Tersedia", occupied: "Terisi", reserved: "Dipesan" };

export default function TablesSettingsPage() {
  const { tenant, updateTenant } = useAuthStore();
  const [saving, setSaving] = useState(false);
  const [tables, setTables] = useState<TableItem[]>(DEMO_TABLES);
  const [tableManagement, setTableManagement] = useState(tenant?.config.pos.enable_table_management ?? true);
  const [editId, setEditId] = useState<string | null>(null);
  const [newTable, setNewTable] = useState({ number: "", capacity: "4", section: "Indoor" });
  const [showAdd, setShowAdd] = useState(false);
  const [editData, setEditData] = useState<Partial<TableItem>>({});

  const sections = [...new Set(tables.map((t) => t.section))];

  const handleAdd = () => {
    if (!newTable.number) { toast.error("Masukkan nomor meja"); return; }
    setTables((prev) => [
      ...prev,
      { id: `t-${Date.now()}`, number: newTable.number, capacity: Number(newTable.capacity), section: newTable.section, status: "available" },
    ]);
    setNewTable({ number: "", capacity: "4", section: "Indoor" });
    setShowAdd(false);
    toast.success("Meja ditambahkan");
  };

  const handleDelete = (id: string) => {
    setTables((prev) => prev.filter((t) => t.id !== id));
    toast.success("Meja dihapus");
  };

  const handleEditSave = (id: string) => {
    setTables((prev) => prev.map((t) => t.id === id ? { ...t, ...editData } : t));
    setEditId(null);
    setEditData({});
    toast.success("Meja diperbarui");
  };

  const handleSave = async () => {
    if (!tenant) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    updateTenant({ ...tenant, config: { ...tenant.config, pos: { ...tenant.config.pos, enable_table_management: tableManagement } } });
    setSaving(false);
    toast.success("Pengaturan meja disimpan");
  };

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Grid3X3 className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Manajemen Meja</h2>
          <p className="text-sm text-muted-foreground">Atur layout meja untuk restoran / kafe</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Aktifkan Manajemen Meja</Label>
              <p className="text-xs text-muted-foreground mt-0.5">Tampilkan pilihan meja di layar POS</p>
            </div>
            <Switch checked={tableManagement} onCheckedChange={setTableManagement} />
          </div>
        </CardContent>
      </Card>

      {tableManagement && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Total Meja", value: tables.length, color: "text-foreground" },
              { label: "Tersedia", value: tables.filter((t) => t.status === "available").length, color: "text-success" },
              { label: "Terisi", value: tables.filter((t) => t.status === "occupied").length, color: "text-destructive" },
            ].map(({ label, value, color }) => (
              <Card key={label}>
                <CardContent className="p-4 text-center">
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Tables by section */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Daftar Meja ({tables.length})</CardTitle>
                <Button size="sm" variant="outline" className="gap-1.5 text-xs h-7" onClick={() => setShowAdd(!showAdd)}>
                  <Plus className="w-3 h-3" />
                  Tambah Meja
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {showAdd && (
                <div className="p-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 space-y-3">
                  <p className="text-xs font-semibold text-primary">Meja Baru</p>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">No. Meja</Label>
                      <Input placeholder="1" value={newTable.number} onChange={(e) => setNewTable((p) => ({ ...p, number: e.target.value }))} className="h-8 text-sm" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Kapasitas</Label>
                      <Select value={newTable.capacity} onValueChange={(v) => setNewTable((p) => ({ ...p, capacity: v }))}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {[2, 4, 6, 8, 10, 12].map((n) => <SelectItem key={n} value={String(n)}>{n} orang</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Area</Label>
                      <Input placeholder="Indoor" value={newTable.section} onChange={(e) => setNewTable((p) => ({ ...p, section: e.target.value }))} className="h-8 text-sm" />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="gap-1 text-xs h-7" onClick={handleAdd}><Check className="w-3 h-3" />Simpan</Button>
                    <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => setShowAdd(false)}><X className="w-3 h-3" /></Button>
                  </div>
                </div>
              )}

              {sections.map((section) => (
                <div key={section}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{section}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {tables.filter((t) => t.section === section).map((table) => (
                      <div
                        key={table.id}
                        className={`relative p-3 rounded-xl border ${STATUS_STYLE[table.status]} flex flex-col gap-1`}
                      >
                        {editId === table.id ? (
                          <div className="space-y-1.5">
                            <Input
                              value={editData.number ?? table.number}
                              onChange={(e) => setEditData((p) => ({ ...p, number: e.target.value }))}
                              className="h-7 text-xs font-mono"
                            />
                            <div className="flex gap-1">
                              <Button size="sm" className="h-6 text-[10px] gap-0.5 flex-1" onClick={() => handleEditSave(table.id)}>
                                <Check className="w-2.5 h-2.5" />OK
                              </Button>
                              <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => { setEditId(null); setEditData({}); }}>
                                <X className="w-2.5 h-2.5" />
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between">
                              <span className="text-lg font-bold leading-none">{table.number}</span>
                              <div className="flex gap-0.5">
                                <button className="w-5 h-5 rounded flex items-center justify-center hover:bg-black/10 transition-colors"
                                  onClick={() => { setEditId(table.id); setEditData({ number: table.number }); }}>
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button className="w-5 h-5 rounded flex items-center justify-center hover:bg-black/10 transition-colors"
                                  onClick={() => handleDelete(table.id)}>
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                            <p className="text-[10px] opacity-70">{table.capacity} orang</p>
                            <Badge variant="outline" className="text-[9px] px-1 py-0 self-start border-current">
                              {STATUS_LABEL[table.status]}
                            </Badge>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}

      <Separator />
      <Button onClick={handleSave} className="gap-2" disabled={saving}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Simpan Pengaturan
      </Button>
    </div>
  );
}
