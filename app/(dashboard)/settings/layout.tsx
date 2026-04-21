"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Store, Palette, Receipt, Printer, Users, Grid3X3,
  Star, CreditCard, Percent, Crown, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/app-header";

const SETTINGS_NAV = [
  { href: "/settings/store", label: "Info Toko", icon: Store, desc: "Nama, alamat, NPWP" },
  { href: "/settings/theme", label: "Tampilan", icon: Palette, desc: "Warna & branding" },
  { href: "/settings/tax", label: "Pajak & Biaya", icon: Percent, desc: "Pajak & service charge" },
  { href: "/settings/payment", label: "Pembayaran", icon: CreditCard, desc: "Metode bayar aktif" },
  { href: "/settings/receipt", label: "Struk", icon: Receipt, desc: "Template cetak" },
  { href: "/settings/printer", label: "Printer", icon: Printer, desc: "Setup printer thermal" },
  { href: "/settings/employees", label: "Karyawan", icon: Users, desc: "Kelola staff & PIN" },
  { href: "/settings/tables", label: "Meja", icon: Grid3X3, desc: "Layout meja & tipe" },
  { href: "/settings/loyalty", label: "Loyalti", icon: Star, desc: "Program poin pelanggan" },
  { href: "/settings/subscription", label: "Langganan", icon: Crown, desc: "Paket & pembayaran" },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <AppHeader title="Pengaturan" subtitle="Konfigurasi toko dan sistem" />
      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <aside className="w-64 border-r border-border bg-background overflow-y-auto shrink-0 hidden md:block">
          <nav className="p-3 space-y-0.5">
            {SETTINGS_NAV.map(({ href, label, icon: Icon, desc }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/70 hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className={cn("w-4 h-4 shrink-0", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-sm font-medium leading-none", active && "text-primary")}>{label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">{desc}</p>
                  </div>
                  {active && <ChevronRight className="w-3.5 h-3.5 text-primary shrink-0" />}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
