"use client";

import { useState, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as RechartTooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import { Download, TrendingUp, ShoppingCart, Package, Users, BarChart3, Calendar } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AppHeader } from "@/components/app-header";
import { useDataStore } from "@/lib/stores";
import { formatCurrency, PAYMENT_METHOD_LABELS } from "@/lib/format";
import { DEMO_SALES_CHART, DEMO_TOP_PRODUCTS } from "@/lib/mock-data";

const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg shadow-lg p-3 text-xs space-y-1">
      <p className="font-semibold text-foreground">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-muted-foreground">{p.name}:</span>
          <span className="font-medium text-foreground">
            {typeof p.value === "number" && p.name.toLowerCase().includes("revenue")
              ? formatCurrency(p.value)
              : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

// Monthly data (mock extended)
const MONTHLY_DATA = [
  { month: "Jan", revenue: 42500000, transactions: 1120, customers: 890 },
  { month: "Feb", revenue: 38900000, transactions: 1050, customers: 820 },
  { month: "Mar", revenue: 45200000, transactions: 1190, customers: 960 },
  { month: "Apr", revenue: 51800000, transactions: 1340, customers: 1050 },
  { month: "Mei", revenue: 48300000, transactions: 1250, customers: 980 },
  { month: "Jun", revenue: 56700000, transactions: 1480, customers: 1150 },
];

const PAYMENT_DATA = [
  { name: "Tunai", value: 45, amount: 26000000 },
  { name: "QRIS", value: 30, amount: 17000000 },
  { name: "Debit", value: 15, amount: 8500000 },
  { name: "E-Wallet", value: 10, amount: 5700000 },
];

const CASHIER_REPORT = [
  { name: "Siti Rahayu", transactions: 142, revenue: 18500000, avg: 130280 },
  { name: "Budi Santoso", transactions: 98, revenue: 12300000, avg: 125510 },
  { name: "Dewi Cahyani", transactions: 87, revenue: 10800000, avg: 124138 },
];

export default function ReportsPage() {
  const { orders, products } = useDataStore();
  const [period, setPeriod] = useState("weekly");

  const completedOrders = orders.filter((o) => o.status === "completed");
  const totalRevenue = completedOrders.reduce((s, o) => s + o.total_amount, 0);
  const totalTransactions = completedOrders.length;
  const avgOrderValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

  // Product sales report
  const productReport = useMemo(() => {
    const map: Record<string, { name: string; qty: number; revenue: number; cost: number }> = {};
    completedOrders.forEach((o) => {
      o.items.forEach((item) => {
        if (!map[item.product_id]) {
          const prod = products.find((p) => p.id === item.product_id);
          map[item.product_id] = {
            name: item.product_name,
            qty: 0,
            revenue: 0,
            cost: prod ? prod.cost_price * item.quantity : 0,
          };
        }
        map[item.product_id].qty += item.quantity;
        map[item.product_id].revenue += item.subtotal;
      });
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  }, [completedOrders, products]);

  const chartData = period === "weekly" ? DEMO_SALES_CHART : MONTHLY_DATA.map(m => ({
    date: m.month, revenue: m.revenue, transactions: m.transactions,
  }));

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <AppHeader
        title="Laporan"
        subtitle="Analitik penjualan dan performa bisnis"
        actions={
          <div className="flex items-center gap-2">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-36 h-8 text-xs">
                <Calendar className="w-3.5 h-3.5 mr-1.5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">7 Hari Terakhir</SelectItem>
                <SelectItem value="monthly">6 Bulan Terakhir</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline" size="sm" className="gap-1.5 h-8 text-xs"
              onClick={() => toast.info("Mengunduh laporan...")}
            >
              <Download className="w-3.5 h-3.5" />Export
            </Button>
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Pendapatan", value: formatCurrency(totalRevenue), icon: TrendingUp, color: "text-primary", change: "+12.5%" },
            { label: "Total Transaksi", value: String(totalTransactions), icon: ShoppingCart, color: "text-info", change: "+8.3%" },
            { label: "Rata-rata Pesanan", value: formatCurrency(avgOrderValue), icon: BarChart3, color: "text-success", change: "+3.8%" },
            { label: "Produk Aktif", value: String(products.filter(p => p.is_active).length), icon: Package, color: "text-warning", change: "" },
          ].map(({ label, value, icon: Icon, color, change }) => (
            <Card key={label}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-xl font-bold">{value}</p>
                    {change && <p className="text-xs text-success font-medium">{change} vs periode lalu</p>}
                  </div>
                  <div className={`w-9 h-9 rounded-lg bg-current/10 flex items-center justify-center ${color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="sales">
          <TabsList className="h-9">
            <TabsTrigger value="sales" className="text-xs">Penjualan</TabsTrigger>
            <TabsTrigger value="products" className="text-xs">Produk</TabsTrigger>
            <TabsTrigger value="payment" className="text-xs">Pembayaran</TabsTrigger>
            <TabsTrigger value="cashier" className="text-xs">Kasir</TabsTrigger>
          </TabsList>

          {/* Sales Tab */}
          <TabsContent value="sales" className="space-y-4 mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Revenue chart */}
              <Card className="lg:col-span-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">Pendapatan</CardTitle>
                  <CardDescription className="text-xs">
                    {period === "weekly" ? "7 hari terakhir" : "6 bulan terakhir"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false}
                        tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`} />
                      <RechartTooltip
                        content={(props) => (
                          <CustomTooltip
                            active={props.active}
                            payload={props.payload?.map(p => ({ name: "revenue", value: p.value as number, color: p.color ?? "var(--chart-1)" }))}
                            label={props.label}
                          />
                        )}
                      />
                      <Area type="monotone" dataKey="revenue" name="revenue" stroke="var(--chart-1)"
                        strokeWidth={2.5} fill="url(#revGrad)" dot={false} activeDot={{ r: 4 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Transaction chart */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">Transaksi</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={chartData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                      <RechartTooltip
                        formatter={(v: number) => [v, "Transaksi"]}
                        contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "11px" }}
                      />
                      <Bar dataKey="transactions" fill="var(--chart-2)" radius={[4, 4, 0, 0]} opacity={0.8} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-4 mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">Produk Terlaris (by Revenue)</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={DEMO_TOP_PRODUCTS} layout="vertical" margin={{ top: 0, right: 15, left: -5, bottom: 0 }}>
                      <XAxis type="number" hide />
                      <YAxis type="category" dataKey="product_name" width={110}
                        tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                        axisLine={false} tickLine={false}
                        tickFormatter={(v) => v.length > 14 ? v.slice(0, 14) + "…" : v} />
                      <RechartTooltip
                        formatter={(v: number) => [formatCurrency(v), "Revenue"]}
                        contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "11px" }}
                      />
                      <Bar dataKey="revenue" fill="var(--chart-1)" radius={[0, 4, 4, 0]} opacity={0.85} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">Tabel Performa Produk</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left text-muted-foreground py-2 font-medium">Produk</th>
                          <th className="text-right text-muted-foreground py-2 font-medium">Qty</th>
                          <th className="text-right text-muted-foreground py-2 font-medium">Revenue</th>
                          <th className="text-right text-muted-foreground py-2 font-medium">Margin</th>
                        </tr>
                      </thead>
                      <tbody>
                        {productReport.map((p, i) => {
                          const margin = p.revenue > 0 ? Math.round(((p.revenue - p.cost) / p.revenue) * 100) : 0;
                          return (
                            <tr key={i} className="border-b border-border/30 hover:bg-muted/30">
                              <td className="py-2 font-medium truncate max-w-[120px]">{p.name}</td>
                              <td className="py-2 text-right">{p.qty}</td>
                              <td className="py-2 text-right font-medium">{formatCurrency(p.revenue)}</td>
                              <td className="py-2 text-right">
                                <span className="text-success font-medium">{margin}%</span>
                              </td>
                            </tr>
                          );
                        })}
                        {productReport.length === 0 && (
                          <tr><td colSpan={4} className="py-8 text-center text-muted-foreground">Belum ada data</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Payment Tab */}
          <TabsContent value="payment" className="space-y-4 mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">Distribusi Metode Pembayaran</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <ResponsiveContainer width={160} height={160}>
                      <PieChart>
                        <Pie data={PAYMENT_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                          paddingAngle={3} dataKey="value">
                          {PAYMENT_DATA.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartTooltip
                          formatter={(v: number) => [`${v}%`, "Persentase"]}
                          contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "11px" }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2 flex-1">
                      {PAYMENT_DATA.map((d, i) => (
                        <div key={d.name} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                            <span className="text-muted-foreground">{d.name}</span>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{d.value}%</p>
                            <p className="text-xs text-muted-foreground">{formatCurrency(d.amount)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">Detail Pembayaran</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {PAYMENT_DATA.map((d, i) => (
                      <div key={d.name} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                            <span className="font-medium">{d.name}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold">{formatCurrency(d.amount)}</span>
                            <Badge variant="secondary" className="ml-2 text-[10px]">{d.value}%</Badge>
                          </div>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-muted">
                          <div
                            className="h-1.5 rounded-full transition-all duration-500"
                            style={{ width: `${d.value}%`, backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Cashier Tab */}
          <TabsContent value="cashier" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Performa Kasir</CardTitle>
                <CardDescription className="text-xs">Ringkasan transaksi per kasir</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        {["Kasir", "Total Transaksi", "Total Revenue", "Rata-rata/Transaksi", "Performa"].map(h => (
                          <th key={h} className="text-left text-xs font-semibold text-muted-foreground px-4 py-3 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {CASHIER_REPORT.map((c, i) => {
                        const maxRev = Math.max(...CASHIER_REPORT.map(r => r.revenue));
                        const pct = Math.round((c.revenue / maxRev) * 100);
                        return (
                          <tr key={c.name} className="border-b border-border/50 hover:bg-muted/30">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                                  {c.name[0]}
                                </div>
                                <span className="font-medium">{c.name}</span>
                                {i === 0 && <Badge className="text-[10px] bg-warning/15 text-warning border-0">Top</Badge>}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-medium">{c.transactions}</td>
                            <td className="px-4 py-3 font-semibold">{formatCurrency(c.revenue)}</td>
                            <td className="px-4 py-3 text-muted-foreground">{formatCurrency(c.avg)}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 rounded-full bg-muted">
                                  <div
                                    className="h-1.5 rounded-full bg-primary transition-all"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-xs text-muted-foreground w-8 text-right">{pct}%</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
