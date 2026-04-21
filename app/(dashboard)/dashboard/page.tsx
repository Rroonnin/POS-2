"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  TrendingUp, TrendingDown, ShoppingCart, Receipt,
  Users, BarChart3, ArrowRight, Package, Plus,
  CreditCard, Clock, CheckCircle2, XCircle, Timer,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip as RechartTooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppHeader } from "@/components/app-header";
import { useDataStore, useAuthStore } from "@/lib/stores";
import { formatCurrency, formatDateTime, timeAgo, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/format";
import { DEMO_STATS, DEMO_SALES_CHART, DEMO_TOP_PRODUCTS } from "@/lib/mock-data";
import type { Order } from "@/lib/types";

const STATUS_CONFIG: Record<string, { label: string; className: string; icon: React.ElementType }> = {
  completed: { label: "Selesai", className: "badge-success", icon: CheckCircle2 },
  processing: { label: "Diproses", className: "badge-info", icon: Timer },
  pending: { label: "Menunggu", className: "badge-warning", icon: Clock },
  void: { label: "Dibatalkan", className: "badge-destructive", icon: XCircle },
  refunded: { label: "Dikembalikan", className: "badge-warning", icon: XCircle },
};

function StatCard({
  title, value, change, icon: Icon, prefix = "",
}: { title: string; value: string; change: number; icon: React.ElementType; prefix?: string }) {
  const positive = change >= 0;
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-foreground">{prefix}{value}</p>
            <div className={`flex items-center gap-1 text-xs font-medium ${positive ? "text-success" : "text-destructive"}`}>
              {positive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>{positive ? "+" : ""}{change}% dari kemarin</span>
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function OrderStatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${cfg.className}`}>
      <cfg.icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name?: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg shadow-lg p-3 text-xs space-y-1">
      <p className="font-semibold text-foreground">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-muted-foreground">
          {p.name === "revenue" ? "Pendapatan: " : "Transaksi: "}
          <span className="font-medium text-foreground">
            {p.name === "revenue" ? formatCurrency(p.value) : `${p.value}x`}
          </span>
        </p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, tenant } = useAuthStore();
  const { orders } = useDataStore();

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 6);

  const todayOrders = orders.filter((o) => {
    const today = new Date().toDateString();
    return new Date(o.created_at).toDateString() === today;
  });

  const todayRevenue = todayOrders
    .filter((o) => o.status === "completed")
    .reduce((s, o) => s + o.total_amount, 0);

  const stats = DEMO_STATS;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <AppHeader
        title={`Selamat datang, ${user?.name?.split(" ")[0]} 👋`}
        subtitle={tenant?.name ?? "Dashboard"}
        actions={
          <Button size="sm" className="gap-1.5 h-8" onClick={() => router.push("/pos")}>
            <ShoppingCart className="w-3.5 h-3.5" />
            Buka Kasir
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Penjualan Hari Ini"
            value={formatCurrency(todayRevenue || stats.today_sales)}
            change={stats.sales_change}
            icon={CreditCard}
          />
          <StatCard
            title="Total Transaksi"
            value={String(todayOrders.length || stats.today_transactions)}
            change={stats.transactions_change}
            icon={Receipt}
          />
          <StatCard
            title="Pelanggan Aktif"
            value={String(stats.today_customers)}
            change={stats.customers_change}
            icon={Users}
          />
          <StatCard
            title="Rata-rata Pesanan"
            value={formatCurrency(stats.today_avg_order)}
            change={stats.avg_order_change}
            icon={ShoppingCart}
          />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Sales chart */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Penjualan Mingguan</CardTitle>
                  <CardDescription className="text-xs">Pendapatan 7 hari terakhir</CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="text-xs h-7 gap-1" asChild>
                  <Link href="/reports"><BarChart3 className="w-3.5 h-3.5" />Lihat Laporan</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={DEMO_SALES_CHART} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => `${(v / 1000000).toFixed(1)}jt`} />
                  <RechartTooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2}
                    fill="url(#revenueGrad)" dot={false} activeDot={{ r: 4, fill: "var(--primary)" }} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top products */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Produk Terlaris</CardTitle>
                <Badge variant="secondary" className="text-[10px]">Minggu ini</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={DEMO_TOP_PRODUCTS.slice(0, 5)} layout="vertical" margin={{ top: 0, right: 5, left: -10, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="product_name" width={90} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    axisLine={false} tickLine={false}
                    tickFormatter={(v) => v.length > 12 ? v.slice(0, 12) + "…" : v} />
                  <RechartTooltip
                    formatter={(v: number) => [formatCurrency(v), "Pendapatan"]}
                    contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "11px" }}
                  />
                  <Bar dataKey="revenue" fill="var(--primary)" radius={[0, 4, 4, 0]} opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent orders + Quick actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Recent orders */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Transaksi Terbaru</CardTitle>
                <Button variant="ghost" size="sm" className="text-xs h-7 gap-1" asChild>
                  <Link href="/orders">Lihat Semua <ArrowRight className="w-3 h-3" /></Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-0">
              {recentOrders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">Belum ada transaksi hari ini</div>
              ) : (
                recentOrders.map((order: Order, i) => (
                  <div key={order.id} className={`flex items-center gap-3 py-2.5 ${i < recentOrders.length - 1 ? "border-b border-border/50" : ""}`}>
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Receipt className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium truncate">{order.order_number}</p>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="truncate">{order.customer_name ?? "Walk-in"}</span>
                        <span>•</span>
                        <span>{timeAgo(order.created_at)}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold">{formatCurrency(order.total_amount)}</p>
                      <p className="text-xs text-muted-foreground">{PAYMENT_METHOD_LABELS[order.payment_method]}</p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Quick actions */}
          <div className="space-y-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Aksi Cepat</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {[
                  { label: "Buka Kasir", icon: ShoppingCart, href: "/pos", variant: "default" as const, desc: "Mulai transaksi baru" },
                  { label: "Tambah Produk", icon: Plus, href: "/products?new=1", variant: "outline" as const, desc: "Input produk baru" },
                  { label: "Lihat Laporan", icon: BarChart3, href: "/reports", variant: "outline" as const, desc: "Analitik penjualan" },
                  { label: "Kelola Stok", icon: Package, href: "/products", variant: "outline" as const, desc: "Manajemen inventaris" },
                ].map(({ label, icon: Icon, href, variant, desc }) => (
                  <Button key={href} variant={variant} className="w-full justify-start gap-3 h-10 text-sm" asChild>
                    <Link href={href}>
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="text-left min-w-0">
                        <p className="font-medium leading-none">{label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{desc}</p>
                      </div>
                    </Link>
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Today summary mini */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Ringkasan Hari Ini</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {[
                  { label: "Selesai", value: orders.filter(o => o.status === "completed").length, color: "text-success" },
                  { label: "Diproses", value: orders.filter(o => o.status === "processing").length, color: "text-info" },
                  { label: "Dibatalkan", value: orders.filter(o => o.status === "void").length, color: "text-destructive" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{label}</span>
                    <span className={`font-bold ${color}`}>{value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
