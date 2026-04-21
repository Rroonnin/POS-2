"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2, Search, Filter, ExternalLink, MoreHorizontal,
  CheckCircle2, XCircle, Clock, Crown, AlertTriangle,
  TrendingUp, Users, Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DEMO_TENANTS, SUBSCRIPTION_PLANS } from "@/lib/mock-data";
import { formatDate, SUBSCRIPTION_PLAN_LABELS } from "@/lib/format";
import { formatCurrency } from "@/lib/format";
import type { Tenant, SubscriptionPlan, SubscriptionStatus } from "@/lib/types";
import { toast } from "sonner";

const PLAN_BADGE: Record<SubscriptionPlan, string> = {
  trial: "bg-muted text-muted-foreground border-border",
  basic: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  pro: "bg-primary/10 text-primary border-primary/20",
  enterprise: "bg-amber-500/10 text-amber-500 border-amber-500/20",
};

const STATUS_BADGE: Record<SubscriptionStatus, { className: string; icon: React.ElementType; label: string }> = {
  active: { className: "badge-success", icon: CheckCircle2, label: "Aktif" },
  trial: { className: "badge-info", icon: Clock, label: "Trial" },
  expired: { className: "badge-destructive", icon: XCircle, label: "Expired" },
  cancelled: { className: "badge-warning", icon: AlertTriangle, label: "Cancelled" },
};

export default function AdminTenantsPage() {
  const router = useRouter();
  const [tenants, setTenants] = useState(DEMO_TENANTS);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = tenants.filter((t) => {
    const matchSearch = !search ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.subdomain.toLowerCase().includes(search.toLowerCase());
    const matchPlan = planFilter === "all" || t.subscription_plan === planFilter;
    const matchStatus = statusFilter === "all" || t.subscription_status === statusFilter;
    return matchSearch && matchPlan && matchStatus;
  });

  const stats = {
    total: tenants.length,
    active: tenants.filter((t) => t.subscription_status === "active").length,
    trial: tenants.filter((t) => t.subscription_status === "trial").length,
    expired: tenants.filter((t) => t.subscription_status === "expired").length,
    mrr: tenants
      .filter((t) => t.subscription_status === "active")
      .reduce((s, t) => {
        const plan = SUBSCRIPTION_PLANS.find((p) => p.id === t.subscription_plan);
        return s + (plan?.price ?? 0);
      }, 0),
  };

  const handleToggleActive = (id: string) => {
    setTenants((prev) => prev.map((t) => t.id === id ? { ...t, is_active: !t.is_active } : t));
    toast.success("Status tenant diperbarui");
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manajemen Tenant</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Kelola semua toko yang terdaftar di platform</p>
        </div>
        <Button size="sm" className="gap-1.5">
          <Building2 className="w-3.5 h-3.5" />
          Export Data
        </Button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: "Total Tenant", value: stats.total, icon: Building2, color: "text-foreground" },
          { label: "Aktif", value: stats.active, icon: CheckCircle2, color: "text-success" },
          { label: "Trial", value: stats.trial, icon: Clock, color: "text-info" },
          { label: "Expired", value: stats.expired, icon: XCircle, color: "text-destructive" },
          { label: "MRR", value: formatCurrency(stats.mrr), icon: TrendingUp, color: "text-primary", isText: true },
        ].map(({ label, value, icon: Icon, color, isText }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <Icon className={`w-4 h-4 ${color}`} />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            className="pl-8 h-9 text-sm"
            placeholder="Cari nama atau subdomain..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={planFilter} onValueChange={setPlanFilter}>
          <SelectTrigger className="w-36 h-9 text-xs">
            <SelectValue placeholder="Semua Paket" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Paket</SelectItem>
            <SelectItem value="trial">Trial</SelectItem>
            <SelectItem value="basic">Basic</SelectItem>
            <SelectItem value="pro">Pro</SelectItem>
            <SelectItem value="enterprise">Enterprise</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36 h-9 text-xs">
            <SelectValue placeholder="Semua Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="active">Aktif</SelectItem>
            <SelectItem value="trial">Trial</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-xs text-muted-foreground ml-1">{filtered.length} tenant</span>
      </div>

      {/* Tenant table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  {["Tenant", "Subdomain", "Paket", "Status", "Berlaku Hingga", "Aktif", "Aksi"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((tenant, i) => {
                  const statusCfg = STATUS_BADGE[tenant.subscription_status];
                  const StatusIcon = statusCfg.icon;
                  return (
                    <tr
                      key={tenant.id}
                      className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${i % 2 === 0 ? "" : "bg-muted/10"}`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <span className="text-xs font-bold text-primary">{tenant.name[0]}</span>
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{tenant.name}</p>
                            <p className="text-[10px] text-muted-foreground">ID: {tenant.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">
                          {tenant.subdomain}.kasirpos.id
                        </code>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-2 py-0.5 gap-1 font-semibold ${PLAN_BADGE[tenant.subscription_plan]}`}
                        >
                          <Crown className="w-2.5 h-2.5" />
                          {SUBSCRIPTION_PLAN_LABELS[tenant.subscription_plan]}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${statusCfg.className}`}>
                          <StatusIcon className="w-2.5 h-2.5" />
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {tenant.subscription_expires_at ? formatDate(tenant.subscription_expires_at) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleActive(tenant.id)}
                          className={`w-8 h-4 rounded-full transition-colors relative ${
                            tenant.is_active ? "bg-success" : "bg-muted"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${
                              tenant.is_active ? "right-0.5" : "left-0.5"
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="w-7 h-7">
                              <MoreHorizontal className="w-3.5 h-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={() => router.push(`/admin/tenants/${tenant.id}`)}>
                              <Building2 className="w-3.5 h-3.5 mr-2" />
                              Detail Tenant
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => router.push(`/admin/tenants/${tenant.id}/config`)}>
                              <Package className="w-3.5 h-3.5 mr-2" />
                              Edit Konfigurasi
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <XCircle className="w-3.5 h-3.5 mr-2" />
                              Suspend Tenant
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
