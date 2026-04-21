"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShoppingCart, Eye, EyeOff, ArrowRight, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/lib/stores";

const schema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const ok = await login(data.email, data.password);
      if (ok) {
        toast.success("Berhasil masuk!", { description: "Selamat datang kembali." });
        router.push("/dashboard");
      } else {
        toast.error("Login gagal", { description: "Email atau password salah." });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left — branding panel */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[56%] relative flex-col justify-between p-12 bg-sidebar overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full bg-primary blur-[120px]" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-chart-2 blur-[100px]" />
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-sidebar-foreground">KasirPOS</span>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-xs text-primary font-medium">Platform POS #1 Indonesia</span>
            </div>
            <h1 className="text-4xl font-bold text-sidebar-foreground leading-tight">
              Kelola bisnis<br />lebih mudah &<br />
              <span className="text-primary">lebih cerdas</span>
            </h1>
            <p className="text-sidebar-foreground/60 text-base leading-relaxed max-w-sm">
              Sistem kasir cloud modern untuk restoran, kafe, dan toko retail. 
              Multi-outlet, multi-kasir, laporan real-time.
            </p>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2">
            {["Multi-Outlet", "Offline Mode", "Laporan Real-time", "QRIS Support", "Printer Thermal"].map((f) => (
              <span key={f} className="text-xs bg-sidebar-accent border border-sidebar-border text-sidebar-foreground/70 px-3 py-1.5 rounded-full">
                {f}
              </span>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-sidebar-border">
            {[
              { label: "Merchant Aktif", value: "2.400+" },
              { label: "Transaksi/Hari", value: "120rb+" },
              { label: "Uptime", value: "99.9%" },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-2xl font-bold text-sidebar-foreground">{value}</p>
                <p className="text-xs text-sidebar-foreground/50 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-sidebar-foreground/30">
          &copy; 2026 KasirPOS. Hak cipta dilindungi.
        </p>
      </div>

      {/* Right — login form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <ShoppingCart className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-base font-bold">KasirPOS</span>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold">Selamat datang kembali</h2>
            <p className="text-sm text-muted-foreground">
              Masuk ke akun KasirPOS Anda
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="nama@toko.com"
                autoComplete="email"
                className="h-11"
                {...register("email")}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm">Password</Label>
                <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                  Lupa password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="h-11 pr-10"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            <Button type="submit" className="w-full h-11 gap-2" disabled={loading}>
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Memproses...</>
              ) : (
                <>Masuk<ArrowRight className="w-4 h-4" /></>
              )}
            </Button>
          </form>

          {/* PIN login shortcut */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-background px-3 text-xs text-muted-foreground">atau</span>
            </div>
          </div>

          <Button variant="outline" className="w-full h-11 gap-2" asChild>
            <Link href="/pin-login">
              <KeyRound className="w-4 h-4" />
              Login sebagai Kasir (PIN)
            </Link>
          </Button>

          {/* Demo credentials */}
          <div className="rounded-lg bg-muted/50 border border-border p-3 space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Akun Demo:</p>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <div className="bg-background rounded-md p-2 border border-border">
                <p className="font-medium">Admin Toko</p>
                <p className="text-muted-foreground">admin@kafenusantara.id</p>
                <p className="text-muted-foreground">password: apapun</p>
              </div>
              <div className="bg-background rounded-md p-2 border border-border">
                <p className="font-medium">Super Admin</p>
                <p className="text-muted-foreground">superadmin@possaas.id</p>
                <p className="text-muted-foreground">password: apapun</p>
              </div>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Belum punya akun?{" "}
            <Link href="/register" className="text-primary font-medium hover:underline">
              Daftar gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
