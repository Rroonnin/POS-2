"use client";

import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip as RechartTooltip, ResponsiveContainer,
  CartesianGrid, Legend,
} from "recharts";
import {
  TrendingUp, Users, Building2, CreditCard,
  ShoppingCart, BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";

// Mock global analytics data
const MONTHLY_REVENUE = [
  { month: "Jan", revenue: 8940000, tenants: 3, transactions: 1240 },
  { month: "Feb", revenue: 11200000, tenants: 4, transactions: 1560 },
  { month: "Mar", revenue: 14500000, tenants: 5, transactions: 2010 },
  { month: "Apr", revenue: 13200000, tenants: 5, transactions: 1830 },
  { month: "Mei", revenue: 18900000, tenants: 6, transactions: 2620 },
  { month: "Jun", revenue: 22400000, tenants: 7, transactions: 3100 },
  { month: "Jul", revenue: 19800000, tenants: 7, transactions: 2740 },
];

const PLAN_DISTRIBUTION = [
  { name: "Trial", value: 1, color: "#64748b" },
  { name: "Basic", value: 2, color: "#3b82f6" },
  { name: "Pro", value: 1, color: "#6366f1" },
  { name: "Enterprise", value: 1, color: "#f59e0b" },
];

const TENANT_GROWTH = [
  { month: "Jan", new: 1, churn: 0, total: 3 },
  { month: "Feb", new: 2, churn: 0, total: 5 },
  { month: "Mar", new: 1, churn: 1, total: 5 },
  { month: "Apr", new: 0, churn: 0, total: 5 },
  { month: "Mei", new: 2, churn: 0, total: 7 },
  { month: "Jun", new: 1, churn: 1, total: 7 },
  { month: "Jul", new: 0, churn: 0, total: 7 },
];

const CustomTooltip = ({
  active, payload, label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name?: string; color?: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg shadow-lg p-3 text-xs space-y-1">
      <p className="font-semibold">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {typeof p.value === "number" && p.name === "revenue" ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

export default function AdminAnalyticsPage() {
  const totalRevenue = MONTHLY_REVENUE.reduce((s, m) => s + m.revenue, 0);
  const totalTransactions = MONTHLY_REVENUE.reduce((s, m) => s + m.transactions, 0);
  const avgRevenuePerTenant = totalRevenue / 5; // 5 tenants avg

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Analytics Global</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Statistik seluruh platform — 7 bulan terakhir</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Revenue (7 bln)", value: formatCurrency(totalRevenue), icon: CreditCard, color: "text-success" },
          { label: "Total Transaksi", value: totalTransactions.toLocaleString("id-ID"), icon: ShoppingCart, color: "text-primary" },
          { label: "Rata-rata / Tenant", value: formatCurrency(avgRevenuePerTenant), icon: Building2, color: "text-info" },
          { label: "Tenant Aktif", value: "5", icon: Users, color: "text-foreground" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Icon className={`w-4 h-4 ${color}`} />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Pendapatan Platform Bulanan
            </CardTitle>
            <CardDescription className="text-xs">Total revenue dari semua tenant</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY_REVENUE} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  axisLine={false} tickLine={false}
                  tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`}
                />
                <RechartTooltip content={<CustomTooltip />} />
                <Area
                  type="monotone" dataKey="revenue" name="revenue"
                  stroke="var(--primary)" strokeWidth={2}
                  fill="url(#g1)" dot={false}
                  activeDot={{ r: 4, fill: "var(--primary)" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Plan distribution */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              Distribusi Paket
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={PLAN_DISTRIBUTION}
                  cx="50%" cy="50%"
                  innerRadius={45} outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {PLAN_DISTRIBUTION.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <RechartTooltip
                  formatter={(v: number) => [`${v} tenant`, ""]}
                  contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "11px" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1.5 w-full mt-2">
              {PLAN_DISTRIBUTION.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="text-[11px] text-muted-foreground">{d.name}: <strong className="text-foreground">{d.value}</strong></span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tenant growth */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            Pertumbuhan Tenant
          </CardTitle>
          <CardDescription className="text-xs">Tenant baru vs churn per bulan</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={TENANT_GROWTH} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
              <RechartTooltip content={<CustomTooltip />} />
              <Legend
                iconType="circle" iconSize={8}
                formatter={(v) => <span style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{v === "new" ? "Tenant Baru" : "Churn"}</span>}
              />
              <Bar dataKey="new" name="new" fill="var(--success)" radius={[3, 3, 0, 0]} opacity={0.85} />
              <Bar dataKey="churn" name="churn" fill="var(--destructive)" radius={[3, 3, 0, 0]} opacity={0.7} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top tenants */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Top Tenant by Transaksi</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2.5">
            {[
              { name: "Restoran Bahagia", plan: "enterprise", txn: 3100, revenue: 187000000 },
              { name: "Kafe Nusantara", plan: "pro", txn: 1842, revenue: 97400000 },
              { name: "Warung Pak Joko", plan: "basic", txn: 980, revenue: 43200000 },
              { name: "Bakery Cantik", plan: "trial", txn: 178, revenue: 8900000 },
            ].map(({ name, plan, txn, revenue }) => (
              <div key={name} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-[10px] font-bold text-primary">{name[0]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{name}</p>
                    <Badge variant="outline" className="text-[9px] px-1.5 capitalize shrink-0">{plan}</Badge>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${(txn / 3100) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">{txn} txn</span>
                  </div>
                </div>
                <p className="text-xs font-semibold text-success shrink-0">{formatCurrency(revenue)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
