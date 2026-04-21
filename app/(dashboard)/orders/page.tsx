"use client";

import { useState, useMemo } from "react";
import {
  Search, Filter, Eye, Printer, XCircle, CheckCircle2,
  Clock, Timer, Receipt, Download, ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { AppHeader } from "@/components/app-header";
import { useDataStore } from "@/lib/stores";
import {
  formatCurrency, formatDateTime, timeAgo,
  ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS, ORDER_TYPE_LABELS,
} from "@/lib/format";
import type { Order } from "@/lib/types";

const STATUS_STYLE: Record<string, string> = {
  completed: "badge-success",
  processing: "badge-info",
  pending: "badge-warning",
  void: "badge-destructive",
  refunded: "badge-warning",
};

const STATUS_ICONS: Record<string, React.ElementType> = {
  completed: CheckCircle2,
  processing: Timer,
  pending: Clock,
  void: XCircle,
  refunded: XCircle,
};

function OrderDetailModal({ order, open, onClose, onVoid }: {
  order: Order | null;
  open: boolean;
  onClose: () => void;
  onVoid: (id: string) => void;
}) {
  if (!order) return null;
  const Icon = STATUS_ICONS[order.status] ?? Clock;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-primary" />
            {order.order_number}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Status + Meta */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Status</p>
              <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_STYLE[order.status]}`}>
                <Icon className="w-3 h-3" />
                {ORDER_STATUS_LABELS[order.status]}
              </span>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Tipe Pesanan</p>
              <p className="font-medium">{ORDER_TYPE_LABELS[order.type]}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Waktu</p>
              <p className="font-medium">{formatDateTime(order.created_at)}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Kasir</p>
              <p className="font-medium">{order.cashier_name}</p>
            </div>
            {order.customer_name && (
              <div className="space-y-0.5">
                <p className="text-xs text-muted-foreground">Pelanggan</p>
                <p className="font-medium">{order.customer_name}</p>
              </div>
            )}
            {order.table_number && (
              <div className="space-y-0.5">
                <p className="text-xs text-muted-foreground">Meja</p>
                <p className="font-medium">#{order.table_number}</p>
              </div>
            )}
          </div>

          <Separator />

          {/* Items */}
          <div className="space-y-2">
            <p className="text-sm font-semibold">Item Pesanan</p>
            {order.items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 text-sm">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                      x{item.quantity}
                    </span>
                    <span className="font-medium">{item.product_name}</span>
                  </div>
                  {item.modifiers.length > 0 && (
                    <p className="text-xs text-muted-foreground pl-7">
                      {item.modifiers.map(m => m.option_name).join(", ")}
                    </p>
                  )}
                  {item.notes && (
                    <p className="text-xs text-muted-foreground italic pl-7">{item.notes}</p>
                  )}
                </div>
                <span className="font-semibold shrink-0">{formatCurrency(item.subtotal)}</span>
              </div>
            ))}
          </div>

          <Separator />

          {/* Totals */}
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.tax_amount > 0 && (
              <div className="flex justify-between text-muted-foreground">
                <span>Pajak</span><span>{formatCurrency(order.tax_amount)}</span>
              </div>
            )}
            {order.service_charge > 0 && (
              <div className="flex justify-between text-muted-foreground">
                <span>Service Charge</span><span>{formatCurrency(order.service_charge)}</span>
              </div>
            )}
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-success">
                <span>Diskon</span><span>-{formatCurrency(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base pt-1 border-t border-border">
              <span>TOTAL</span><span className="text-primary">{formatCurrency(order.total_amount)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Pembayaran</span>
              <span className="font-medium">{PAYMENT_METHOD_LABELS[order.payment_method]}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          {order.status === "completed" && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
              onClick={() => { onVoid(order.id); onClose(); }}
            >
              <XCircle className="w-3.5 h-3.5" />Void
            </Button>
          )}
          <Button
            variant="outline" size="sm" className="gap-1.5"
            onClick={() => { toast.info("Mencetak struk..."); onClose(); }}
          >
            <Printer className="w-3.5 h-3.5" />Cetak Ulang
          </Button>
          <Button size="sm" onClick={onClose}>Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function OrdersPage() {
  const { orders, updateOrderStatus } = useDataStore();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPayment, setFilterPayment] = useState("all");
  const [filterDate, setFilterDate] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const filtered = useMemo(() => {
    const now = new Date();
    return orders
      .filter((o) => {
        const matchSearch = !search ||
          o.order_number.toLowerCase().includes(search.toLowerCase()) ||
          (o.customer_name ?? "").toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === "all" || o.status === filterStatus;
        const matchPayment = filterPayment === "all" || o.payment_method === filterPayment;
        const orderDate = new Date(o.created_at);
        const matchDate =
          filterDate === "all" ||
          (filterDate === "today" && orderDate.toDateString() === now.toDateString()) ||
          (filterDate === "week" && now.getTime() - orderDate.getTime() < 7 * 86400000);
        return matchSearch && matchStatus && matchPayment && matchDate;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [orders, search, filterStatus, filterPayment, filterDate]);

  const totalRevenue = filtered
    .filter((o) => o.status === "completed")
    .reduce((s, o) => s + o.total_amount, 0);

  const handleVoid = (id: string) => {
    updateOrderStatus(id, "void");
    toast.success("Transaksi dibatalkan");
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <AppHeader
        title="Transaksi"
        subtitle={`${orders.length} total transaksi`}
        actions={
          <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => toast.info("Export sedang diproses...")}>
            <Download className="w-3.5 h-3.5" />Export
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Ditampilkan", value: filtered.length, sub: "transaksi" },
            { label: "Pendapatan", value: formatCurrency(totalRevenue), sub: "dari transaksi selesai" },
            { label: "Selesai", value: filtered.filter(o => o.status === "completed").length, sub: "transaksi" },
            { label: "Dibatalkan", value: filtered.filter(o => o.status === "void").length, sub: "transaksi" },
          ].map(({ label, value, sub }) => (
            <Card key={label}>
              <CardContent className="p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-xl font-bold mt-0.5">{value}</p>
                <p className="text-[10px] text-muted-foreground">{sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Cari no. transaksi, pelanggan..."
              className="pl-9 h-9 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={filterDate} onValueChange={setFilterDate}>
            <SelectTrigger className="w-36 h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Tanggal</SelectItem>
              <SelectItem value="today">Hari Ini</SelectItem>
              <SelectItem value="week">7 Hari Terakhir</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-36 h-9 text-sm">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterPayment} onValueChange={setFilterPayment}>
            <SelectTrigger className="w-40 h-9 text-sm">
              <SelectValue placeholder="Pembayaran" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Metode</SelectItem>
              {Object.entries(PAYMENT_METHOD_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  {["No. Transaksi", "Pelanggan", "Waktu", "Tipe", "Pembayaran", "Total", "Status", ""].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-muted-foreground px-4 py-3 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-16 text-center text-muted-foreground text-sm">
                      <Receipt className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p>Tidak ada transaksi ditemukan</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((order) => {
                    const Icon = STATUS_ICONS[order.status] ?? Clock;
                    return (
                      <tr
                        key={order.id}
                        className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => { setSelectedOrder(order); setShowDetail(true); }}
                      >
                        <td className="px-4 py-3 font-mono text-xs font-medium">{order.order_number}</td>
                        <td className="px-4 py-3">{order.customer_name ?? "Walk-in"}</td>
                        <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">{timeAgo(order.created_at)}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-[10px] font-normal">
                            {ORDER_TYPE_LABELS[order.type]}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{PAYMENT_METHOD_LABELS[order.payment_method]}</td>
                        <td className="px-4 py-3 font-semibold">{formatCurrency(order.total_amount)}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_STYLE[order.status]}`}>
                            <Icon className="w-3 h-3" />
                            {ORDER_STATUS_LABELS[order.status]}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            variant="ghost" size="icon" className="w-7 h-7"
                            onClick={(e) => { e.stopPropagation(); setSelectedOrder(order); setShowDetail(true); }}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {filtered.length > 0 && (
            <div className="px-4 py-3 border-t border-border bg-muted/20 text-xs text-muted-foreground">
              Menampilkan {filtered.length} dari {orders.length} transaksi
            </div>
          )}
        </Card>
      </div>

      <OrderDetailModal
        order={selectedOrder}
        open={showDetail}
        onClose={() => { setShowDetail(false); setSelectedOrder(null); }}
        onVoid={handleVoid}
      />
    </div>
  );
}
