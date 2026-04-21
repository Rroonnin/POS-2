"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Users, Plus, Edit, Trash2, Check, Eye, EyeOff,
  ShieldCheck, User, Shield,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { DEMO_USERS } from "@/lib/mock-data";
import type { UserProfile, Role } from "@/lib/types";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(["tenant_admin", "manager", "cashier"]),
  pin: z.string().length(6, "PIN harus 6 digit").regex(/^\d+$/, "PIN hanya angka"),
  is_active: z.boolean(),
});
type FormData = z.infer<typeof schema>;

const ROLE_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  tenant_admin: { label: "Admin", icon: ShieldCheck, color: "text-primary" },
  manager: { label: "Manager", icon: Shield, color: "text-warning" },
  cashier: { label: "Kasir", icon: User, color: "text-muted-foreground" },
  super_admin: { label: "Super Admin", icon: ShieldCheck, color: "text-destructive" },
};

function EmployeeForm({ user, onSave, onClose }: {
  user?: UserProfile;
  onSave: (d: FormData) => void;
  onClose: () => void;
}) {
  const [showPin, setShowPin] = useState(false);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      role: (user?.role as "tenant_admin" | "manager" | "cashier") ?? "cashier",
      pin: user?.pin ?? "",
      is_active: user?.is_active ?? true,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Nama Lengkap</Label>
        <Input {...register("name")} />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label>Email</Label>
        <Input type="email" {...register("email")} />
        {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label>Role / Jabatan</Label>
        <Select onValueChange={(v) => setValue("role", v as Role)} defaultValue={user?.role ?? "cashier"}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tenant_admin">Admin</SelectItem>
            <SelectItem value="manager">Manager</SelectItem>
            <SelectItem value="cashier">Kasir</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>PIN (6 digit)</Label>
        <div className="relative">
          <Input
            type={showPin ? "text" : "password"}
            inputMode="numeric"
            maxLength={6}
            placeholder="••••••"
            className="pr-10 font-mono tracking-widest"
            {...register("pin")}
          />
          <button type="button" onClick={() => setShowPin(!showPin)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.pin && <p className="text-xs text-destructive">{errors.pin.message}</p>}
      </div>
      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
        <Label>Status Aktif</Label>
        <Switch checked={watch("is_active")} onCheckedChange={(v) => setValue("is_active", v)} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
        <Button type="submit" className="gap-1.5"><Check className="w-3.5 h-3.5" />Simpan</Button>
      </DialogFooter>
    </form>
  );
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<UserProfile[]>(
    DEMO_USERS.filter((u) => u.role !== "super_admin")
  );
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState<UserProfile | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleSave = (data: FormData) => {
    if (editUser) {
      setEmployees((prev) => prev.map((e) => e.id === editUser.id ? { ...e, ...data } : e));
      toast.success("Data karyawan diperbarui");
    } else {
      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        tenant_id: "tenant-001",
        outlet_id: "outlet-001",
        name: data.name,
        email: data.email,
        role: data.role,
        pin: data.pin,
        is_active: data.is_active,
        created_at: new Date().toISOString(),
      };
      setEmployees((prev) => [...prev, newUser]);
      toast.success("Karyawan ditambahkan");
    }
    setShowForm(false);
    setEditUser(undefined);
  };

  const handleDelete = (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    setDeleteId(null);
    toast.success("Karyawan dihapus");
  };

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Manajemen Karyawan</h2>
            <p className="text-sm text-muted-foreground">{employees.length} karyawan terdaftar</p>
          </div>
        </div>
        <Button size="sm" className="gap-1.5" onClick={() => { setEditUser(undefined); setShowForm(true); }}>
          <Plus className="w-3.5 h-3.5" />Tambah
        </Button>
      </div>

      <div className="grid gap-3">
        {employees.map((emp) => {
          const roleConfig = ROLE_CONFIG[emp.role] ?? ROLE_CONFIG.cashier;
          const RoleIcon = roleConfig.icon;
          return (
            <Card key={emp.id}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-primary font-bold">{emp.name[0]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold">{emp.name}</p>
                      <Badge variant="secondary" className={`text-[10px] gap-1 ${roleConfig.color}`}>
                        <RoleIcon className="w-2.5 h-2.5" />
                        {roleConfig.label}
                      </Badge>
                      {!emp.is_active && (
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">Nonaktif</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{emp.email}</p>
                    <p className="text-xs text-muted-foreground">PIN: {"•".repeat(6)}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="w-8 h-8"
                      onClick={() => { setEditUser(emp); setShowForm(true); }}>
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="w-8 h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => setDeleteId(emp.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={showForm} onOpenChange={(v) => { setShowForm(v); if (!v) setEditUser(undefined); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              {editUser ? "Edit Karyawan" : "Tambah Karyawan Baru"}
            </DialogTitle>
          </DialogHeader>
          <EmployeeForm
            user={editUser}
            onSave={handleSave}
            onClose={() => { setShowForm(false); setEditUser(undefined); }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="w-4 h-4" />Hapus Karyawan
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Yakin ingin menghapus karyawan ini?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Batal</Button>
            <Button variant="destructive" onClick={() => deleteId && handleDelete(deleteId)}>Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
