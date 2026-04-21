"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShoppingCart, ArrowRight, Loader2, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/lib/stores";

const schema = z.object({
  store_name: z.string().min(3, "Nama toko minimal 3 karakter"),
  subdomain: z
    .string()
    .min(3, "Subdomain minimal 3 karakter")
    .regex(/^[a-z0-9-]+$/, "Hanya huruf kecil, angka, dan tanda hubung"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: "Password tidak sama",
  path: ["confirm_password"],
});

type FormData = z.infer<typeof schema>;

const PERKS = [
  "14 hari trial gratis",
  "Tidak perlu kartu kredit",
  "Setup dalam 5 menit",
  "Support via WhatsApp",
];

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"form" | "success">("form");

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const storeName = watch("store_name");
  const handleStoreNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue("store_name", val);
    setValue("subdomain", val.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, ""));
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    // Demo: auto-login after register
    await login(data.email, data.password);
    setLoading(false);
    setStep("success");
    setTimeout(() => {
      toast.success("Selamat datang di KasirPOS!", { description: `Toko ${data.store_name} siap digunakan.` });
      router.push("/dashboard");
    }, 1500);
  };

  if (step === "success") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-16 h-16 rounded-full bg-success/15 border border-success/30 flex items-center justify-center mx-auto">
            <Check className="w-8 h-8 text-success" />
          </div>
          <h2 className="text-2xl font-bold">Pendaftaran Berhasil!</h2>
          <p className="text-muted-foreground text-sm">Mengalihkan ke dashboard...</p>
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-2/5 flex-col justify-between p-12 bg-sidebar relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute -top-20 -left-20 w-[500px] h-[500px] rounded-full bg-primary blur-[100px]" />
        </div>
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-sidebar-foreground">KasirPOS</span>
        </div>
        <div className="relative z-10 space-y-5">
          <h2 className="text-3xl font-bold text-sidebar-foreground leading-tight">
            Mulai trial gratis<br />
            <span className="text-primary">14 hari</span>
          </h2>
          <ul className="space-y-3">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm text-sidebar-foreground/70">
                <div className="w-5 h-5 rounded-full bg-success/20 border border-success/30 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-success" />
                </div>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative z-10 text-xs text-sidebar-foreground/30">&copy; 2026 KasirPOS</p>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-7">
          <div className="flex items-center gap-3 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <ShoppingCart className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-base font-bold">KasirPOS</span>
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-bold">Buat akun baru</h2>
            <p className="text-sm text-muted-foreground">Daftar dan mulai trial gratis 14 hari</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Nama Toko / Bisnis</Label>
              <Input
                placeholder="Kafe Nusantara"
                className="h-11"
                {...register("store_name")}
                onChange={handleStoreNameChange}
              />
              {errors.store_name && <p className="text-xs text-destructive">{errors.store_name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Subdomain</Label>
              <div className="flex items-center h-11 rounded-md border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                <Input
                  placeholder="kafenusantara"
                  className="flex-1 border-0 h-full focus-visible:ring-0 focus-visible:ring-offset-0"
                  {...register("subdomain")}
                />
                <span className="px-3 text-sm text-muted-foreground bg-muted border-l border-input h-full flex items-center whitespace-nowrap">
                  .kasirpos.id
                </span>
              </div>
              {errors.subdomain && <p className="text-xs text-destructive">{errors.subdomain.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" placeholder="nama@toko.com" className="h-11" {...register("email")} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Password</Label>
                <Input type="password" placeholder="••••••••" className="h-11" {...register("password")} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Konfirmasi Password</Label>
                <Input type="password" placeholder="••••••••" className="h-11" {...register("confirm_password")} />
                {errors.confirm_password && <p className="text-xs text-destructive">{errors.confirm_password.message}</p>}
              </div>
            </div>

            <Button type="submit" className="w-full h-11 gap-2" disabled={loading}>
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Membuat akun...</>
              ) : (
                <>Daftar Gratis<ArrowRight className="w-4 h-4" /></>
              )}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Dengan mendaftar, Anda menyetujui{" "}
              <a href="#" className="underline">Syarat & Ketentuan</a>{" "}
              dan{" "}
              <a href="#" className="underline">Kebijakan Privasi</a>.
            </p>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">
              Masuk sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
