"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShoppingCart, ArrowLeft, Send, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({ email: z.string().email("Email tidak valid") });
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const { register, handleSubmit, getValues, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (_data: FormData) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSent(true);
    toast.success("Email terkirim!", { description: "Cek kotak masuk Anda." });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-7">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <ShoppingCart className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-base font-bold">KasirPOS</span>
        </div>

        {sent ? (
          <div className="space-y-5 text-center">
            <div className="w-16 h-16 rounded-full bg-success/15 border border-success/30 flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-success" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold">Email Terkirim!</h2>
              <p className="text-sm text-muted-foreground">
                Kami telah mengirim link reset password ke{" "}
                <span className="font-medium text-foreground">{getValues("email")}</span>.
                Cek kotak masuk (atau folder spam) Anda.
              </p>
            </div>
            <Button variant="outline" className="gap-2" asChild>
              <Link href="/login"><ArrowLeft className="w-4 h-4" />Kembali ke Login</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold">Lupa Password?</h2>
              <p className="text-sm text-muted-foreground">
                Masukkan email Anda dan kami akan mengirimkan link reset password.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="nama@toko.com" className="h-11" {...register("email")} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <Button type="submit" className="w-full h-11 gap-2" disabled={loading}>
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Mengirim...</> : <><Send className="w-4 h-4" />Kirim Link Reset</>}
              </Button>
            </form>

            <Button variant="ghost" className="w-full gap-2" asChild>
              <Link href="/login"><ArrowLeft className="w-4 h-4" />Kembali ke Login</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
