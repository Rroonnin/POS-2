"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus, Edit, Trash2, Tag, Check, Coffee, GlassWater,
  UtensilsCrossed, Cookie, IceCream, Package, Pizza, Sandwich,
  Beef, Apple, ShoppingBag, Gift, Star, Sparkles,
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
import type { Category } from "@/lib/types";

const ICON_OPTIONS = [
  { name: "Coffee", icon: Coffee },
  { name: "GlassWater", icon: GlassWater },
  { name: "UtensilsCrossed", icon: UtensilsCrossed },
  { name: "Cookie", icon: Cookie },
  { name: "IceCream", icon: IceCream },
  { name: "Package", icon: Package },
  { name: "Pizza", icon: Pizza },
  { name: "Sandwich", icon: Sandwich },
  { name: "Beef", icon: Beef },
  { name: "Apple", icon: Apple },
  { name: "ShoppingBag", icon: ShoppingBag },
  { name: "Gift", icon: Gift },
  { name: "Star", icon: Star },
  { name: "Sparkles", icon: Sparkles },
];

const COLOR_OPTIONS = [
  "#f59e0b", "#3b82f6", "#ef4444", "#8b5cf6",
  "#ec4899", "#10b981", "#f97316", "#06b6d4",
  "#6366f1", "#84cc16", "#e11d48", "#0ea5e9",
];

const schema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  icon: z.string().min(1, "Pilih icon"),
  color: z.string().min(1, "Pilih warna"),
});
type FormData = z.infer<typeof schema>;

function CategoryForm({
  category, onSave, onClose,
}: { category?: Category; onSave: (d: FormData) => void; onClose: () => void }) {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: category?.name ?? "", icon: category?.icon ?? "Coffee", color: category?.color ?? "#6366f1" },
  });
  const selectedIcon = watch("icon");
  const selectedColor = watch("color");

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Nama Kategori *</Label>
        <Input placeholder="Minuman Panas" {...register("name")} />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>Icon</Label>
        <div className="grid grid-cols-7 gap-2">
          {ICON_OPTIONS.map(({ name, icon: Icon }) => (
            <button
              key={name}
              type="button"
              onClick={() => setValue("icon", name)}
              className={`flex items-center justify-center h-10 w-10 rounded-lg border transition-all ${
                selectedIcon === name
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:border-primary/30 text-muted-foreground"
              }`}
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Warna</Label>
        <div className="flex flex-wrap gap-2">
          {COLOR_OPTIONS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setValue("color", color)}
              className="w-8 h-8 rounded-full border-2 transition-all hover:scale-110"
              style={{
                backgroundColor: color,
                borderColor: selectedColor === color ? "var(--foreground)" : "transparent",
              }}
            >
              {selectedColor === color && (
                <Check className="w-3 h-3 text-white mx-auto" style={{ filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.5))" }} />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="p-3 bg-muted/50 rounded-lg">
        <p className="text-xs font-medium text-muted-foreground mb-2">Preview:</p>
        <div className="flex items-center gap-2">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${selectedColor}20`, border: `1px solid ${selectedColor}40` }}
          >
            {(() => {
              const IconComp = ICON_OPTIONS.find(i => i.name === selectedIcon)?.icon ?? Coffee;
              return <IconComp className="w-4 h-4" style={{ color: selectedColor }} />;
            })()}
          </div>
          <span className="text-sm font-medium">{watch("name") || "Nama Kategori"}</span>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
        <Button type="submit" className="gap-1.5"><Check className="w-3.5 h-3.5" />Simpan</Button>
      </DialogFooter>
    </form>
  );
}

export default function CategoriesPage() {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useDataStore();
  const [showForm, setShowForm] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleSave = (data: FormData) => {
    if (editCategory) {
      updateCategory(editCategory.id, data);
      toast.success("Kategori diperbarui");
    } else {
      addCategory({
        id: `cat-${Date.now()}`,
        tenant_id: "tenant-001",
        name: data.name,
        icon: data.icon,
        color: data.color,
        sort_order: categories.length + 1,
        is_active: true,
      });
      toast.success("Kategori ditambahkan");
    }
    setShowForm(false);
    setEditCategory(undefined);
  };

  const handleDelete = (id: string) => {
    const inUse = products.some((p) => p.category_id === id);
    if (inUse) {
      toast.error("Tidak bisa hapus", { description: "Kategori ini sedang digunakan oleh produk." });
      return;
    }
    deleteCategory(id);
    setDeleteId(null);
    toast.success("Kategori dihapus");
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <AppHeader
        title="Kategori"
        subtitle={`${categories.length} kategori aktif`}
        actions={
          <Button size="sm" className="gap-1.5 h-8" onClick={() => { setEditCategory(undefined); setShowForm(true); }}>
            <Plus className="w-3.5 h-3.5" />Tambah Kategori
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-5">
        {categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Tag className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="font-medium text-muted-foreground">Belum ada kategori</p>
            <p className="text-sm text-muted-foreground/60 mb-4">Buat kategori untuk mengelompokkan produk</p>
            <Button size="sm" onClick={() => setShowForm(true)}>Buat Kategori Pertama</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {categories.map((cat) => {
              const productCount = products.filter((p) => p.category_id === cat.id).length;
              const IconComp = ICON_OPTIONS.find(i => i.name === cat.icon)?.icon ?? Package;
              return (
                <Card key={cat.id} className="group relative overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4 space-y-3">
                    {/* Icon */}
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${cat.color}20`, border: `1px solid ${cat.color}40` }}
                    >
                      <IconComp className="w-6 h-6" style={{ color: cat.color }} />
                    </div>

                    {/* Info */}
                    <div>
                      <p className="font-semibold text-sm leading-tight">{cat.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{productCount} produk</p>
                    </div>

                    {/* Sort order */}
                    <Badge variant="outline" className="text-[10px]">Urutan #{cat.sort_order}</Badge>

                    {/* Actions overlay */}
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="secondary" size="icon" className="w-7 h-7 shadow-sm"
                        onClick={() => { setEditCategory(cat); setShowForm(true); }}
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="secondary" size="icon" className="w-7 h-7 shadow-sm text-destructive hover:text-destructive"
                        onClick={() => setDeleteId(cat.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>

                    {/* Color accent bar */}
                    <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ backgroundColor: cat.color }} />
                  </CardContent>
                </Card>
              );
            })}

            {/* Add card */}
            <button
              onClick={() => { setEditCategory(undefined); setShowForm(true); }}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-border text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors min-h-[140px]"
            >
              <Plus className="w-8 h-8" />
              <span className="text-sm font-medium">Tambah Kategori</span>
            </button>
          </div>
        )}
      </div>

      <Dialog open={showForm} onOpenChange={(v) => { setShowForm(v); if (!v) setEditCategory(undefined); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-primary" />
              {editCategory ? "Edit Kategori" : "Tambah Kategori Baru"}
            </DialogTitle>
          </DialogHeader>
          <CategoryForm
            category={editCategory}
            onSave={handleSave}
            onClose={() => { setShowForm(false); setEditCategory(undefined); }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="w-4 h-4" />Hapus Kategori
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Kategori yang masih memiliki produk tidak bisa dihapus.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Batal</Button>
            <Button variant="destructive" onClick={() => deleteId && handleDelete(deleteId)}>Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
