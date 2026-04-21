"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus, Search, Edit2, Trash2, Package,
  ToggleLeft, ToggleRight, AlertTriangle, ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { AppHeader } from "@/components/app-header";
import { useDataStore } from "@/lib/stores";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/lib/types";

const productSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  category_id: z.string().min(1, "Pilih kategori"),
  price: z.number({ invalid_type_error: "Masukkan harga" }).min(0),
  cost_price: z.number({ invalid_type_error: "Masukkan harga modal" }).min(0),
  sku: z.string().optional(),
  description: z.string().optional(),
  track_inventory: z.boolean(),
  stock_quantity: z.number().min(0).optional(),
  is_active: z.boolean(),
});
type ProductFormData = z.infer<typeof productSchema>;

function ProductForm({
  product, categories, onSave, onClose,
}: {
  product?: Product;
  categories: Array<{ id: string; name: string }>;
  onSave: (data: ProductFormData) => void;
  onClose: () => void;
}) {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      category_id: product?.category_id ?? "",
      price: product?.price ?? 0,
      cost_price: product?.cost_price ?? 0,
      sku: product?.sku ?? "",
      description: product?.description ?? "",
      track_inventory: product?.track_inventory ?? false,
      stock_quantity: product?.stock_quantity ?? 0,
      is_active: product?.is_active ?? true,
    },
  });

  const trackInventory = watch("track_inventory");
  const isActive = watch("is_active");

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 space-y-1.5">
          <Label>Nama Produk *</Label>
          <Input placeholder="Kopi Hitam" {...register("name")} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Kategori *</Label>
          <Select onValueChange={(v) => setValue("category_id", v)} defaultValue={product?.category_id}>
            <SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.category_id && <p className="text-xs text-destructive">{errors.category_id.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>SKU</Label>
          <Input placeholder="KP001" {...register("sku")} />
        </div>

        <div className="space-y-1.5">
          <Label>Harga Jual (Rp) *</Label>
          <Input type="number" placeholder="18000" {...register("price", { valueAsNumber: true })} />
          {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Harga Modal (Rp)</Label>
          <Input type="number" placeholder="6000" {...register("cost_price", { valueAsNumber: true })} />
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label>Deskripsi</Label>
          <Textarea placeholder="Deskripsi singkat produk..." rows={2} {...register("description")} />
        </div>

        <div className="flex items-center justify-between col-span-2 bg-muted/50 rounded-lg px-3 py-2.5">
          <div>
            <p className="text-sm font-medium">Lacak Stok</p>
            <p className="text-xs text-muted-foreground">Aktifkan untuk manajemen inventaris</p>
          </div>
          <Switch
            checked={trackInventory}
            onCheckedChange={(v) => setValue("track_inventory", v)}
          />
        </div>

        {trackInventory && (
          <div className="col-span-2 space-y-1.5">
            <Label>Jumlah Stok</Label>
            <Input type="number" placeholder="100" {...register("stock_quantity", { valueAsNumber: true })} />
          </div>
        )}

        <div className="flex items-center justify-between col-span-2 bg-muted/50 rounded-lg px-3 py-2.5">
          <div>
            <p className="text-sm font-medium">Produk Aktif</p>
            <p className="text-xs text-muted-foreground">Produk tampil di layar kasir</p>
          </div>
          <Switch
            checked={isActive}
            onCheckedChange={(v) => setValue("is_active", v)}
          />
        </div>
      </div>

      <DialogFooter className="pt-2 gap-2">
        <Button type="button" variant="outline" onClick={onClose} className="flex-1">Batal</Button>
        <Button type="submit" className="flex-1">
          {product ? "Simpan Perubahan" : "Tambah Produk"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ProductsPage() {
  const { products, categories, addProduct, updateProduct, deleteProduct } = useDataStore();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | undefined>(undefined);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = useMemo(() =>
    products.filter((p) => {
      const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.includes(search);
      const matchCat = categoryFilter === "all" || p.category_id === categoryFilter;
      const matchStatus = statusFilter === "all" || (statusFilter === "active" ? p.is_active : !p.is_active);
      return matchSearch && matchCat && matchStatus;
    }),
    [products, search, categoryFilter, statusFilter]
  );

  const getCategoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "—";

  const handleSave = (data: ProductFormData) => {
    if (editProduct) {
      updateProduct(editProduct.id, data);
      toast.success("Produk berhasil diperbarui");
    } else {
      addProduct({
        id: `prod-${Date.now()}`,
        tenant_id: "tenant-001",
        category_id: data.category_id,
        name: data.name,
        description: data.description ?? "",
        sku: data.sku ?? `SKU-${Date.now()}`,
        barcode: "",
        price: data.price,
        cost_price: data.cost_price,
        image_url: "",
        is_active: data.is_active,
        track_inventory: data.track_inventory,
        stock_quantity: data.stock_quantity ?? 0,
        modifiers: [],
        custom_fields: {},
      });
      toast.success("Produk berhasil ditambahkan");
    }
    setShowForm(false);
    setEditProduct(undefined);
  };

  const handleDelete = (id: string) => {
    deleteProduct(id);
    setDeleteConfirm(null);
    toast.success("Produk dihapus");
  };

  const stats = {
    total: products.length,
    active: products.filter((p) => p.is_active).length,
    lowStock: products.filter((p) => p.track_inventory && p.stock_quantity <= 5).length,
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <AppHeader
        title="Manajemen Produk"
        subtitle={`${products.length} produk terdaftar`}
        actions={
          <Button size="sm" className="gap-1.5 h-8" onClick={() => { setEditProduct(undefined); setShowForm(true); }}>
            <Plus className="w-3.5 h-3.5" />
            Tambah Produk
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Total Produk", value: stats.total, color: "text-foreground" },
            { label: "Produk Aktif", value: stats.active, color: "text-success" },
            { label: "Stok Menipis", value: stats.lowStock, color: stats.lowStock > 0 ? "text-warning" : "text-muted-foreground" },
          ].map(({ label, value, color }) => (
            <Card key={label}>
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              className="pl-9 h-9 text-sm"
              placeholder="Cari nama atau SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-40 h-9 text-xs">
              <SelectValue placeholder="Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kategori</SelectItem>
              {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32 h-9 text-xs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua</SelectItem>
              <SelectItem value="active">Aktif</SelectItem>
              <SelectItem value="inactive">Nonaktif</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-xs text-muted-foreground">{filtered.length} produk</span>
        </div>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    {["Produk", "Kategori", "Harga Jual", "Harga Modal", "Margin", "Stok", "Status", "Aksi"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider first:pl-5">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <Package className="w-10 h-10 text-muted-foreground/30" />
                          <p className="text-sm text-muted-foreground">Tidak ada produk</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((product, i) => {
                      const margin = product.cost_price > 0
                        ? Math.round(((product.price - product.cost_price) / product.price) * 100)
                        : null;
                      return (
                        <tr
                          key={product.id}
                          className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${i % 2 === 0 ? "" : "bg-muted/5"}`}
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                                {product.image_url ? (
                                  <img src={product.image_url} alt={product.name} className="w-full h-full object-cover rounded-lg" />
                                ) : (
                                  <Package className="w-4 h-4 text-muted-foreground" />
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-sm leading-tight">{product.name}</p>
                                <p className="text-[10px] text-muted-foreground">SKU: {product.sku || "—"}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className="text-[10px] font-normal">
                              {getCategoryName(product.category_id)}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 font-semibold tabular-nums">{formatCurrency(product.price)}</td>
                          <td className="px-4 py-3 text-muted-foreground tabular-nums">{formatCurrency(product.cost_price)}</td>
                          <td className="px-4 py-3">
                            {margin !== null ? (
                              <span className={`text-xs font-medium ${margin >= 50 ? "text-success" : margin >= 30 ? "text-warning" : "text-destructive"}`}>
                                {margin}%
                              </span>
                            ) : "—"}
                          </td>
                          <td className="px-4 py-3">
                            {product.track_inventory ? (
                              <span className={`text-xs font-medium ${product.stock_quantity <= 5 ? "text-destructive" : "text-foreground"}`}>
                                {product.stock_quantity <= 5 && <AlertTriangle className="w-3 h-3 inline mr-0.5" />}
                                {product.stock_quantity}
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">∞</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => updateProduct(product.id, { is_active: !product.is_active })}
                              className="flex items-center gap-1.5 text-xs"
                            >
                              {product.is_active ? (
                                <><ToggleRight className="w-4 h-4 text-success" /><span className="text-success">Aktif</span></>
                              ) : (
                                <><ToggleLeft className="w-4 h-4 text-muted-foreground" /><span className="text-muted-foreground">Nonaktif</span></>
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost" size="icon" className="w-7 h-7"
                                onClick={() => { setEditProduct(product); setShowForm(true); }}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost" size="icon" className="w-7 h-7 text-muted-foreground hover:text-destructive"
                                onClick={() => setDeleteConfirm(product.id)}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Product form dialog */}
      <Dialog open={showForm} onOpenChange={(o) => { if (!o) { setShowForm(false); setEditProduct(undefined); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editProduct ? "Edit Produk" : "Tambah Produk Baru"}</DialogTitle>
          </DialogHeader>
          <ProductForm
            product={editProduct}
            categories={categories}
            onSave={handleSave}
            onClose={() => { setShowForm(false); setEditProduct(undefined); }}
          />
        </DialogContent>
      </Dialog>

      {/* Delete confirm dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={(o) => { if (!o) setDeleteConfirm(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-4 h-4" />
              Hapus Produk?
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Tindakan ini tidak dapat dibatalkan. Produk akan dihapus secara permanen.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)} className="flex-1">Batal</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)} className="flex-1">Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
