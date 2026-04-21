"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Search, Plus, Edit, Users, Star, Phone, Mail,
  ShoppingCart, Check, TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { AppHeader } from "@/components/app-header";
import { useDataStore } from "@/lib/stores";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Customer } from "@/lib/types";

const schema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  phone: z.string().min(10, "No HP minimal 10 digit"),
  email: z.string().email("Email tidak valid").or(z.literal("")),
});
type FormData = z.infer<typeof schema>;

function CustomerForm({ customer, onSave, onClose }: {
  customer?: Customer;
  onSave: (d: FormData) => void;
  onClose: () => void;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: customer?.name ?? "", phone: customer?.phone ?? "", email: customer?.email ?? "" },
  });

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Nama Lengkap *</Label>
        <Input placeholder="Reza Mahendra" {...register("name")} />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label>No. HP *</Label>
        <Input type="tel" placeholder="081234567890" {...register("phone")} />
        {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label>Email (opsional)</Label>
        <Input type="email" placeholder="email@contoh.com" {...register("email")} />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
        <Button type="submit" className="gap-1.5"><Check className="w-3.5 h-3.5" />Simpan</Button>
      </DialogFooter>
    </form>
  );
}

function getLoyaltyTier(points: number): { label: string; color: string } {
  if (points >= 5000) return { label: "Platinum", color: "text-chart-2" };
  if (points >= 2000) return { label: "Gold", color: "text-warning" };
  if (points >= 500) return { label: "Silver", color: "text-muted-foreground" };
  return { label: "Bronze", color: "text-chart-5" };
}

export default function CustomersPage() {
  const { customers, orders, addCustomer, updateCustomer } = useDataStore();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | undefined>();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const filtered = useMemo(() => {
    return customers.filter((c) =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [customers, search]);

  const totalLoyaltyPoints = customers.reduce((s, c) => s + c.loyalty_points, 0);
  const totalRevenue = customers.reduce((s, c) => s + c.total_spent, 0);

  const customerOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return orders.filter((o) => o.customer_id === selectedCustomer.id || o.customer_name === selectedCustomer.name);
  }, [selectedCustomer, orders]);

  const handleSave = (data: FormData) => {
    if (editCustomer) {
      updateCustomer(editCustomer.id, data);
      toast.success("Data pelanggan diperbarui");
    } else {
      addCustomer({
        id: `cust-${Date.now()}`,
        tenant_id: "tenant-001",
        name: data.name,
        phone: data.phone,
        email: data.email,
        loyalty_points: 0,
        total_spent: 0,
        visit_count: 0,
        created_at: new Date().toISOString(),
      });
      toast.success("Pelanggan ditambahkan");
    }
    setShowForm(false);
    setEditCustomer(undefined);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <AppHeader
        title="Pelanggan"
        subtitle={`${customers.length} pelanggan terdaftar`}
        actions={
          <Button size="sm" className="gap-1.5 h-8" onClick={() => { setEditCustomer(undefined); setShowForm(true); }}>
            <Plus className="w-3.5 h-3.5" />Tambah Pelanggan
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Pelanggan", value: customers.length, icon: Users, color: "text-primary" },
            { label: "Total Kunjungan", value: customers.reduce((s, c) => s + c.visit_count, 0), icon: ShoppingCart, color: "text-info" },
            { label: "Total Poin Aktif", value: totalLoyaltyPoints.toLocaleString(), icon: Star, color: "text-warning" },
            { label: "Total Revenue", value: formatCurrency(totalRevenue), icon: TrendingUp, color: "text-success" },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label}>
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className={`text-lg font-bold mt-0.5 ${color}`}>{value}</p>
                  </div>
                  <Icon className={`w-5 h-5 ${color} opacity-60`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Cari nama, telepon, email..."
            className="pl-9 h-9 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  {["Pelanggan", "Kontak", "Kunjungan", "Total Belanja", "Poin Loyalti", "Tier", ""].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-muted-foreground px-4 py-3 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center text-muted-foreground text-sm">
                      <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p>Tidak ada pelanggan ditemukan</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((customer) => {
                    const tier = getLoyaltyTier(customer.loyalty_points);
                    return (
                      <tr
                        key={customer.id}
                        className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => setSelectedCustomer(customer)}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-primary font-bold text-sm">{customer.name[0]}</span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium">{customer.name}</p>
                              <p className="text-xs text-muted-foreground">Sejak {formatDate(customer.created_at)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5 text-xs">
                              <Phone className="w-3 h-3 text-muted-foreground" />
                              <span>{customer.phone}</span>
                            </div>
                            {customer.email && (
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Mail className="w-3 h-3" />
                                <span className="truncate max-w-[140px]">{customer.email}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center font-medium">{customer.visit_count}x</td>
                        <td className="px-4 py-3 font-semibold">{formatCurrency(customer.total_spent)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <Star className="w-3.5 h-3.5 text-warning" />
                            <span className="font-medium">{customer.loyalty_points.toLocaleString()}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-semibold ${tier.color}`}>{tier.label}</span>
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            variant="ghost" size="icon" className="w-7 h-7"
                            onClick={(e) => { e.stopPropagation(); setEditCustomer(customer); setShowForm(true); }}
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Customer detail modal */}
      <Dialog open={!!selectedCustomer} onOpenChange={(v) => !v && setSelectedCustomer(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              {selectedCustomer?.name}
            </DialogTitle>
          </DialogHeader>
          {selectedCustomer && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">No. HP</p>
                  <p className="font-medium">{selectedCustomer.phone}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedCustomer.email || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Kunjungan</p>
                  <p className="font-bold text-primary">{selectedCustomer.visit_count}x</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Belanja</p>
                  <p className="font-bold text-success">{formatCurrency(selectedCustomer.total_spent)}</p>
                </div>
              </div>

              {/* Loyalty */}
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-warning" />
                    <span className="text-sm font-semibold">Poin Loyalti</span>
                  </div>
                  <Badge className="text-xs bg-primary/15 text-primary border-0">
                    {getLoyaltyTier(selectedCustomer.loyalty_points).label}
                  </Badge>
                </div>
                <p className="text-2xl font-bold text-primary">{selectedCustomer.loyalty_points.toLocaleString()} poin</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Setara {formatCurrency(selectedCustomer.loyalty_points * 100)}
                </p>
              </div>

              {/* Recent transactions */}
              {customerOrders.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold">Transaksi Terbaru</p>
                  {customerOrders.slice(0, 3).map((o) => (
                    <div key={o.id} className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-xs">{o.order_number}</p>
                        <p className="text-xs text-muted-foreground">{o.items.length} item</p>
                      </div>
                      <span className="font-semibold">{formatCurrency(o.total_amount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { if (selectedCustomer) { setEditCustomer(selectedCustomer); setShowForm(true); setSelectedCustomer(null); } }}>
              <Edit className="w-3.5 h-3.5 mr-1.5" />Edit
            </Button>
            <Button onClick={() => setSelectedCustomer(null)}>Tutup</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Form dialog */}
      <Dialog open={showForm} onOpenChange={(v) => { setShowForm(v); if (!v) setEditCustomer(undefined); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              {editCustomer ? "Edit Pelanggan" : "Tambah Pelanggan Baru"}
            </DialogTitle>
          </DialogHeader>
          <CustomerForm
            customer={editCustomer}
            onSave={handleSave}
            onClose={() => { setShowForm(false); setEditCustomer(undefined); }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
