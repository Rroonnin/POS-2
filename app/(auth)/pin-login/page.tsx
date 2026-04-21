"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShoppingCart, Delete, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/stores";

const PAD_KEYS = ["1","2","3","4","5","6","7","8","9","","0","⌫"];

export default function PinLoginPage() {
  const router = useRouter();
  const { pinLogin } = useAuthStore();
  const [pin, setPin] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  const handleKey = useCallback((k: string) => {
    if (loading) return;
    if (k === "⌫") {
      setPin((p) => p.slice(0, -1));
      setError(false);
    } else if (k && pin.length < 6) {
      setPin((p) => [...p, k]);
      setError(false);
    }
  }, [loading, pin.length]);

  // Keyboard support
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) handleKey(e.key);
      if (e.key === "Backspace") handleKey("⌫");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleKey]);

  // Auto-submit when 6 digits entered
  useEffect(() => {
    if (pin.length === 6) {
      void submit(pin.join(""));
    }
  }, [pin]);

  const submit = async (value: string) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const ok = await pinLogin(value);
    setLoading(false);
    if (ok) {
      toast.success("Login berhasil!");
      router.push("/pos");
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => { setShake(false); setPin([]); }, 600);
      toast.error("PIN salah", { description: "Coba lagi." });
    }
  };

  return (
    <div className="min-h-screen bg-sidebar flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto">
            <ShoppingCart className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-sidebar-foreground">KasirPOS</h1>
            <p className="text-sm text-sidebar-foreground/60 mt-0.5">Masukkan PIN Anda untuk mulai</p>
          </div>
        </div>

        {/* PIN dots */}
        <div className={`flex items-center justify-center gap-3 ${shake ? "animate-[shake_0.5s_ease-in-out]" : ""}`}
          style={{ animation: shake ? "shake 0.5s ease-in-out" : undefined }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                i < pin.length
                  ? error
                    ? "bg-destructive border-destructive scale-110"
                    : "bg-primary border-primary scale-110"
                  : "border-sidebar-border bg-sidebar-accent"
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-center text-sm text-destructive animate-pulse">PIN salah. Coba lagi.</p>
        )}

        {/* PIN Pad */}
        <div className="grid grid-cols-3 gap-3">
          {PAD_KEYS.map((k, i) => (
            <button
              key={i}
              onClick={() => handleKey(k)}
              disabled={!k || loading}
              className={`
                relative h-16 rounded-2xl font-semibold text-xl transition-all duration-100 select-none
                ${!k ? "pointer-events-none" : ""}
                ${k === "⌫"
                  ? "bg-sidebar-accent/80 text-sidebar-foreground hover:bg-sidebar-accent active:scale-95"
                  : k
                  ? "bg-sidebar-accent text-sidebar-foreground hover:bg-primary/20 active:scale-95 active:bg-primary/30"
                  : ""}
              `}
            >
              {k === "⌫" ? <Delete className="w-5 h-5 mx-auto" /> : k}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 text-sm text-sidebar-foreground/60">
            <Loader2 className="w-4 h-4 animate-spin" />
            Memverifikasi...
          </div>
        )}

        {/* Demo PINs */}
        <div className="bg-sidebar-accent/60 border border-sidebar-border rounded-xl p-3 space-y-2">
          <p className="text-xs font-medium text-sidebar-foreground/50">PIN Demo:</p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { label: "Admin", pin: "123456" },
              { label: "Kasir", pin: "654321" },
              { label: "Manager", pin: "111222" },
            ].map(({ label, pin: p }) => (
              <button
                key={label}
                onClick={() => { setPin([]); setError(false); setTimeout(() => setPin(p.split("")), 50); }}
                className="bg-sidebar-accent border border-sidebar-border rounded-lg p-2 text-center hover:border-primary/40 hover:bg-primary/10 transition-colors"
              >
                <p className="font-medium text-sidebar-foreground">{label}</p>
                <p className="text-sidebar-foreground/40 font-mono">{p}</p>
              </button>
            ))}
          </div>
        </div>

        <Button variant="ghost" size="sm" className="w-full text-sidebar-foreground/50 hover:text-sidebar-foreground" asChild>
          <Link href="/login">
            <ArrowLeft className="w-4 h-4" /> Kembali ke login email
          </Link>
        </Button>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  );
}
