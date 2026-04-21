"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search, X, Plus, Minus, Trash2, ShoppingCart,
  Banknote, CreditCard, QrCode, Wallet, Smartphone,
  ArrowLeft, Package, CheckCircle2, Printer, Tag,
  UtensilsCrossed, ShoppingBag, Bike, SlidersHorizontal,
  ChevronDown, ChevronUp, ReceiptText, Percent, User,
} from "lucide-react";
import * as LucideIcons from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCartStore, usePosStore, useDataStore, useAuthStore } from "@/lib/stores";
import { formatCurrency } from "@/lib/format";
import { generateOrderNumber } from "@/lib/mock-data";
import type { Product, ModifierGroup, CartModifier, OrderType, Order } from "@/lib/types";

// ─── Icon Resolver ────────────────────────────────────────────
function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = (LucideIcons as Record<string, React.ElementType>)[name] ?? Package;
  return <Icon className={className} />;
}

// ─── Constants ────────────────────────────────────────────────
const PAYMENT_METHODS = [
  { id: "cash",        label: "Tunai",     icon: Banknote,    color: "text-success" },
  { id: "qris",        label: "QRIS",      icon: QrCode,      color: "text-primary" },
  { id: "debit_card",  label: "Debit",     icon: CreditCard,  color: "text-info" },
  { id: "credit_card", label: "Kredit",    icon: CreditCard,  color: "text-warning" },
  { id: "ewallet",     label: "E-Wallet",  icon: Wallet,      color: "text-chart-2" },
  { id: "transfer",    label: "Transfer",  icon: Smartphone,  color: "text-chart-3" },
] as const;

const ORDER_TYPES: { id: OrderType; label: string; icon: React.ElementType }[] = [
  { id: "dine_in",   label: "Dine In",     icon: UtensilsCrossed },
  { id: "take_away", label: "Take Away",   icon: ShoppingBag },
  { id: "delivery",  label: "Delivery",    icon: Bike },
];

// ─── Modifier Modal ───────────────────────────────────────────
function ModifierModal({
  product, open, onClose, onConfirm,
}: {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onConfirm: (modifiers: CartModifier[], notes: string) => void;
}) {
  const [selected, setSelected] = useState<Record<string, CartModifier[]>>({});
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (open) { setSelected({}); setNotes(""); }
  }, [open]);

  if (!product) return null;

  const toggleOption = (group: ModifierGroup, optId: string) => {
    const opt = group.options.find((o) => o.id === optId);
    if (!opt) return;
    const modifier: CartModifier = {
      group_id: group.id, group_name: group.name,
      option_id: opt.id, option_name: opt.name, price: opt.price,
    };
    setSelected((prev) => {
      const current = prev[group.id] ?? [];
      if (!group.multiple) return { ...prev, [group.id]: [modifier] };
      const exists = current.find((m) => m.option_id === optId);
      return { ...prev, [group.id]: exists ? current.filter((m) => m.option_id !== optId) : [...current, modifier] };
    });
  };

  const allModifiers = Object.values(selected).flat();
  const extraPrice = allModifiers.reduce((s, m) => s + m.price, 0);
  const totalPrice = product.price + extraPrice;
  const requiredMet = product.modifiers.filter((g) => g.required).every((g) => (selected[g.id]?.length ?? 0) > 0);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            {product.name}
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            Harga dasar: {formatCurrency(product.price)}
          </p>
        </DialogHeader>

        <div className="space-y-5">
          {product.modifiers.map((group) => (
            <div key={group.id} className="space-y-2.5">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">{group.name}</p>
                {group.required && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">Wajib</Badge>
                )}
                {group.multiple && (
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4">Pilih beberapa</Badge>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {group.options.map((opt) => {
                  const isSelected = !!selected[group.id]?.find((m) => m.option_id === opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleOption(group, opt.id)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm font-medium transition-all touch-target ${
                        isSelected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:border-primary/40 hover:bg-muted"
                      }`}
                    >
                      <span>{opt.name}</span>
                      {opt.price > 0 && (
                        <span className={`text-xs ${isSelected ? "text-primary" : "text-muted-foreground"}`}>
                          +{formatCurrency(opt.price)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="space-y-1.5">
            <p className="text-sm font-medium">Catatan (opsional)</p>
            <Input
              placeholder="Contoh: tidak pakai bawang, kurang pedas..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="text-sm"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2 flex-col sm:flex-row pt-2">
          <Button variant="outline" onClick={onClose} className="flex-1">Batal</Button>
          <Button
            onClick={() => {
              if (!requiredMet) { toast.error("Pilih modifier wajib terlebih dahulu"); return; }
              onConfirm(allModifiers, notes);
            }}
            disabled={!requiredMet}
            className="flex-1 gap-2"
          >
            <Plus className="w-4 h-4" />
            Tambah — {formatCurrency(totalPrice)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Payment Modal ────────────────────────────────────────────
function PaymentModal({
  open, onClose, onPaid,
}: {
  open: boolean;
  onClose: () => void;
  onPaid: (method: string, cashAmount: number) => void;
}) {
  const { subtotal, tax_amount, service_charge, discount_amount, total_amount } = useCartStore();
  const [method, setMethod] = useState("cash");
  const [cashInput, setCashInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) { setMethod("cash"); setCashInput(""); }
  }, [open]);

  const cashPaid = Number(cashInput.replace(/\D/g, "")) || 0;
  const change = cashPaid - total_amount;

  const quickAmounts = [
    total_amount,
    Math.ceil(total_amount / 50000) * 50000,
    Math.ceil(total_amount / 100000) * 100000,
    500000,
  ].filter((v, i, arr) => arr.indexOf(v) === i && v >= total_amount).slice(0, 4);

  const canPay = method !== "cash" || cashPaid >= total_amount;

  const handlePay = async () => {
    if (!canPay) { toast.error("Uang yang diberikan kurang"); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    setLoading(false);
    onPaid(method, cashPaid || total_amount);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[95dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-primary" />
            Proses Pembayaran
          </DialogTitle>
        </DialogHeader>

        {/* Total callout */}
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Total Tagihan</p>
          <p className="text-3xl font-bold text-primary tabular-nums">{formatCurrency(total_amount)}</p>
        </div>

        {/* Breakdown */}
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span><span className="tabular-nums">{formatCurrency(subtotal)}</span>
          </div>
          {tax_amount > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>PPN (11%)</span><span className="tabular-nums">{formatCurrency(tax_amount)}</span>
            </div>
          )}
          {service_charge > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>Service Charge (5%)</span><span className="tabular-nums">{formatCurrency(service_charge)}</span>
            </div>
          )}
          {discount_amount > 0 && (
            <div className="flex justify-between text-success font-medium">
              <span>Diskon</span><span className="tabular-nums">−{formatCurrency(discount_amount)}</span>
            </div>
          )}
        </div>

        <Separator />

        {/* Payment methods */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Metode Pembayaran</p>
          <div className="grid grid-cols-3 gap-2">
            {PAYMENT_METHODS.map(({ id, label, icon: Icon, color }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMethod(id)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-medium transition-all touch-target ${
                  method === id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-primary/30 hover:bg-muted"
                }`}
              >
                <Icon className={`w-5 h-5 ${method === id ? "text-primary" : color}`} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Cash input */}
        {method === "cash" && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Uang Diterima</p>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={cashInput ? Number(cashInput).toLocaleString("id-ID") : ""}
              onChange={(e) => setCashInput(e.target.value.replace(/\D/g, ""))}
              className="text-right text-xl font-bold h-12 tabular-nums"
            />
            <div className="grid grid-cols-4 gap-2">
              {quickAmounts.map((a) => (
                <Button
                  key={a} variant="outline" size="sm" className="text-xs h-9"
                  onClick={() => setCashInput(String(a))}
                >
                  {a >= 1000000 ? `${a / 1000000}jt` : `${a / 1000}rb`}
                </Button>
              ))}
            </div>
            {cashPaid >= total_amount && (
              <div className="flex items-center justify-between bg-success/10 border border-success/20 rounded-lg px-3 py-2.5">
                <span className="text-sm font-medium text-success">Kembalian</span>
                <span className="text-xl font-bold text-success tabular-nums">{formatCurrency(change)}</span>
              </div>
            )}
          </div>
        )}

        {/* QRIS */}
        {method === "qris" && (
          <div className="flex flex-col items-center gap-3 py-2">
            <div className="w-44 h-44 bg-white rounded-xl flex items-center justify-center border-2 border-dashed border-border p-3">
              <QrCode className="w-full h-full text-foreground" />
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Scan QR code dengan aplikasi pembayaran apapun (GoPay, OVO, DANA, dll)
            </p>
          </div>
        )}

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose} className="flex-1" disabled={loading}>
            Batal
          </Button>
          <Button
            onClick={handlePay}
            disabled={!canPay || loading}
            className="flex-1 gap-2"
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />Memproses...</>
            ) : (
              <><CheckCircle2 className="w-4 h-4" />Bayar Sekarang</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Receipt Modal ────────────────────────────────────────────
function ReceiptModal({ order, open, onClose }: { order: Order | null; open: boolean; onClose: () => void }) {
  if (!order) return null;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm">
            <ReceiptText className="w-4 h-4 text-success" />
            Struk Pembayaran
          </DialogTitle>
        </DialogHeader>
        <div className="font-mono text-xs space-y-0.5 bg-muted/40 rounded-lg p-4">
          <div className="text-center space-y-0.5 mb-3">
            <p className="font-bold text-sm">KAFE NUSANTARA</p>
            <p className="text-muted-foreground">Jl. Sudirman No. 12, Jakarta</p>
            <p className="text-muted-foreground">Tel: 021-555-1234</p>
            <div className="border-t border-dashed border-border my-2" />
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>No. Order</span><span>{order.order_number}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Kasir</span><span>{order.cashier_name}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Tipe</span><span className="capitalize">{order.type.replace("_", " ")}</span>
          </div>
          {order.table_number && (
            <div className="flex justify-between text-muted-foreground">
              <span>Meja</span><span>{order.table_number}</span>
            </div>
          )}
          <div className="border-t border-dashed border-border my-2" />
          {order.items.map((item, i) => (
            <div key={i} className="space-y-0.5">
              <div className="flex justify-between">
                <span className="flex-1">{item.product_name}</span>
                <span className="ml-2 shrink-0 tabular-nums">{formatCurrency(item.subtotal)}</span>
              </div>
              <div className="text-muted-foreground pl-2">
                {item.quantity}x × {formatCurrency(item.unit_price)}
                {item.modifiers.map((m) => (
                  <div key={m.option_id}>  + {m.option_name} {m.price > 0 ? `(+${formatCurrency(m.price)})` : ""}</div>
                ))}
                {item.notes && <div>  * {item.notes}</div>}
              </div>
            </div>
          ))}
          <div className="border-t border-dashed border-border my-2" />
          <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">{formatCurrency(order.subtotal)}</span></div>
          {order.tax_amount > 0 && <div className="flex justify-between text-muted-foreground"><span>PPN 11%</span><span className="tabular-nums">{formatCurrency(order.tax_amount)}</span></div>}
          {order.service_charge > 0 && <div className="flex justify-between text-muted-foreground"><span>Service</span><span className="tabular-nums">{formatCurrency(order.service_charge)}</span></div>}
          {order.discount_amount > 0 && <div className="flex justify-between text-success"><span>Diskon</span><span className="tabular-nums">−{formatCurrency(order.discount_amount)}</span></div>}
          <div className="border-t border-dashed border-border my-1" />
          <div className="flex justify-between font-bold text-sm">
            <span>TOTAL</span><span className="tabular-nums">{formatCurrency(order.total_amount)}</span>
          </div>
          <div className="text-center mt-3 text-muted-foreground">
            <p>Terima kasih atas kunjungan Anda!</p>
            <p>Selamat datang kembali :)</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" className="flex-1 gap-2" onClick={() => { toast.success("Struk dicetak!"); }}>
            <Printer className="w-4 h-4" />Cetak
          </Button>
          <Button size="sm" className="flex-1" onClick={onClose}>Selesai</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Cart Item Row ────────────────────────────────────────────
function CartItemRow({ item }: { item: ReturnType<typeof useCartStore.getState>["items"][0] }) {
  const { updateQuantity, removeItem } = useCartStore();
  return (
    <div className="flex items-start gap-2 py-2 border-b border-border/40 last:border-0 group">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-tight truncate">{item.product_name}</p>
        {item.modifiers.length > 0 && (
          <p className="text-[10px] text-muted-foreground truncate">
            {item.modifiers.map((m) => m.option_name).join(", ")}
          </p>
        )}
        {item.notes && <p className="text-[10px] text-warning italic truncate">"{item.notes}"</p>}
        <p className="text-xs font-semibold text-primary mt-0.5 tabular-nums">{formatCurrency(item.subtotal)}</p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Button
          variant="outline" size="icon"
          className="w-7 h-7 rounded-full border-border"
          onClick={() => updateQuantity(item.cart_item_id, item.quantity - 1)}
        >
          <Minus className="w-3 h-3" />
        </Button>
        <span className="w-6 text-center text-sm font-bold tabular-nums">{item.quantity}</span>
        <Button
          variant="outline" size="icon"
          className="w-7 h-7 rounded-full border-border"
          onClick={() => updateQuantity(item.cart_item_id, item.quantity + 1)}
        >
          <Plus className="w-3 h-3" />
        </Button>
        <Button
          variant="ghost" size="icon"
          className="w-7 h-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={() => removeItem(item.cart_item_id)}
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

// ─── Cart Panel ───────────────────────────────────────────────
function CartPanel({ onCheckout }: { onCheckout: () => void }) {
  const {
    items, order_type, table_number, customer_name,
    subtotal, tax_amount, service_charge, discount_amount, total_amount,
    setOrderType, setTableNumber, setCustomer, clearCart, setDiscount,
  } = useCartStore();

  const [showDiscount, setShowDiscount] = useState(false);
  const [discInput, setDiscInput] = useState("");
  const [discType, setDiscType] = useState<"fixed" | "percent">("fixed");

  const applyDiscount = () => {
    const v = Number(discInput) || 0;
    setDiscount(v, discType);
    setShowDiscount(false);
    toast.success(`Diskon ${discType === "percent" ? v + "%" : formatCurrency(v)} diterapkan`);
  };

  return (
    <div className="flex flex-col h-full bg-card border-l border-border">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-primary" />
          <span className="font-semibold text-sm">Pesanan</span>
          {items.length > 0 && (
            <Badge className="h-5 min-w-5 text-[10px] tabular-nums">{items.reduce((s, i) => s + i.quantity, 0)}</Badge>
          )}
        </div>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive hover:text-destructive hover:bg-destructive/10" onClick={clearCart}>
            <Trash2 className="w-3 h-3 mr-1" />Hapus
          </Button>
        )}
      </div>

      {/* Order type */}
      <div className="px-3 py-2 border-b border-border shrink-0">
        <div className="grid grid-cols-3 gap-1.5">
          {ORDER_TYPES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setOrderType(id)}
              className={`flex flex-col items-center gap-1 py-2 px-1 rounded-lg border text-[10px] font-medium transition-all ${
                order_type === id ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/30 hover:bg-muted"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {order_type === "dine_in" && (
          <Input
            placeholder="No. Meja"
            value={table_number}
            onChange={(e) => setTableNumber(e.target.value)}
            className="mt-2 h-8 text-xs"
          />
        )}

        <div className="relative mt-2">
          <User className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
          <Input
            placeholder="Nama pelanggan (opsional)"
            value={customer_name}
            onChange={(e) => setCustomer(e.target.value, "")}
            className="h-8 text-xs pl-7"
          />
        </div>
      </div>

      {/* Items list */}
      <ScrollArea className="flex-1 px-3">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[120px] text-center py-8">
            <ShoppingCart className="w-10 h-10 text-muted-foreground/30 mb-2" />
            <p className="text-sm text-muted-foreground">Keranjang kosong</p>
            <p className="text-xs text-muted-foreground/60 mt-0.5">Tap produk untuk menambahkan</p>
          </div>
        ) : (
          <div className="py-1">
            {items.map((item) => (
              <CartItemRow key={item.cart_item_id} item={item} />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Totals & checkout */}
      {items.length > 0 && (
        <div className="border-t border-border px-4 py-3 space-y-2 shrink-0">
          {/* Discount toggle */}
          <button
            type="button"
            className="flex items-center gap-1.5 text-xs text-primary hover:underline"
            onClick={() => setShowDiscount(!showDiscount)}
          >
            <Percent className="w-3 h-3" />
            {discount_amount > 0 ? `Diskon aktif: −${formatCurrency(discount_amount)}` : "Tambah diskon"}
            {showDiscount ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {showDiscount && (
            <div className="flex gap-2 items-center">
              <div className="flex rounded-lg border border-border overflow-hidden">
                <button
                  type="button"
                  className={`px-2 py-1 text-xs font-medium transition-colors ${discType === "fixed" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                  onClick={() => setDiscType("fixed")}
                >Rp</button>
                <button
                  type="button"
                  className={`px-2 py-1 text-xs font-medium transition-colors ${discType === "percent" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                  onClick={() => setDiscType("percent")}
                >%</button>
              </div>
              <Input
                type="number"
                placeholder="0"
                value={discInput}
                onChange={(e) => setDiscInput(e.target.value)}
                className="flex-1 h-8 text-xs"
              />
              <Button size="sm" className="h-8 text-xs px-3" onClick={applyDiscount}>OK</Button>
            </div>
          )}

          {/* Order summary */}
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span><span className="tabular-nums">{formatCurrency(subtotal)}</span>
            </div>
            {tax_amount > 0 && (
              <div className="flex justify-between text-muted-foreground">
                <span>PPN 11%</span><span className="tabular-nums">{formatCurrency(tax_amount)}</span>
              </div>
            )}
            {service_charge > 0 && (
              <div className="flex justify-between text-muted-foreground">
                <span>Service 5%</span><span className="tabular-nums">{formatCurrency(service_charge)}</span>
              </div>
            )}
            {discount_amount > 0 && (
              <div className="flex justify-between text-success font-medium">
                <span>Diskon</span><span className="tabular-nums">−{formatCurrency(discount_amount)}</span>
              </div>
            )}
          </div>

          <Separator />

          <div className="flex justify-between font-bold text-base">
            <span>Total</span>
            <span className="text-primary tabular-nums">{formatCurrency(total_amount)}</span>
          </div>

          <Button
            className="w-full h-12 text-base font-semibold gap-2 mt-1"
            onClick={onCheckout}
            disabled={items.length === 0}
          >
            <CreditCard className="w-4 h-4" />
            Bayar {formatCurrency(total_amount)}
          </Button>
        </div>
      )}
    </div>
  );
}

// ─── Product Card ─────────────────────────────────────────────
function ProductCard({ product, onTap }: { product: Product; onTap: (p: Product) => void }) {
  return (
    <button
      type="button"
      onClick={() => onTap(product)}
      className="group flex flex-col rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all text-left overflow-hidden active:scale-95"
    >
      {/* Image / placeholder */}
      <div className="aspect-square bg-muted relative overflow-hidden">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-8 h-8 text-muted-foreground/30" />
          </div>
        )}
        {product.track_inventory && product.stock_quantity <= 5 && (
          <div className="absolute top-1.5 right-1.5">
            <Badge variant="destructive" className="text-[9px] px-1.5 h-4">Sisa {product.stock_quantity}</Badge>
          </div>
        )}
        {product.modifiers.length > 0 && (
          <div className="absolute bottom-1.5 right-1.5">
            <div className="w-5 h-5 rounded-full bg-primary/80 backdrop-blur-sm flex items-center justify-center">
              <SlidersHorizontal className="w-2.5 h-2.5 text-white" />
            </div>
          </div>
        )}
      </div>
      <div className="p-2.5 flex flex-col gap-0.5">
        <p className="text-xs font-semibold leading-tight line-clamp-2">{product.name}</p>
        <p className="text-sm font-bold text-primary tabular-nums">{formatCurrency(product.price)}</p>
      </div>
    </button>
  );
}

// ─── Main POS Page ────────────────────────────────────────────
export default function PosPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    categories, filtered_products,
    active_category, search_query,
    setActiveCategory, setSearchQuery, loadData,
  } = usePosStore();
  const { addItem, items } = useCartStore();
  const { addOrder } = useDataStore();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showModifier, setShowModifier] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [showCart, setShowCart] = useState(false); // mobile cart sheet

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { loadData(); }, [loadData]);

  const handleProductTap = useCallback((product: Product) => {
    if (product.modifiers.length > 0) {
      setSelectedProduct(product);
      setShowModifier(true);
    } else {
      addItem(product, [], "");
      toast.success(`${product.name} ditambahkan`, { duration: 1000 });
    }
  }, [addItem]);

  const handleModifierConfirm = useCallback((modifiers: CartModifier[], notes: string) => {
    if (!selectedProduct) return;
    addItem(selectedProduct, modifiers, notes);
    toast.success(`${selectedProduct.name} ditambahkan`, { duration: 1000 });
    setShowModifier(false);
    setSelectedProduct(null);
  }, [selectedProduct, addItem]);

  const handlePaymentComplete = useCallback((paymentMethod: string, cashAmount: number) => {
    const { items: cartItems, order_type, table_number, customer_name, subtotal, tax_amount, service_charge, discount_amount, total_amount, clearCart } = useCartStore.getState();

    const order: Order = {
      id: `ord-${Date.now()}`,
      tenant_id: "tenant-001",
      outlet_id: "outlet-001",
      order_number: generateOrderNumber(),
      status: "completed",
      type: order_type,
      table_number: table_number || undefined,
      customer_name: customer_name || "Walk-in",
      items: cartItems.map((ci) => ({
        id: `oi-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        order_id: "",
        product_id: ci.product_id,
        product_name: ci.product_name,
        quantity: ci.quantity,
        unit_price: ci.unit_price,
        modifiers: ci.modifiers,
        notes: ci.notes,
        subtotal: ci.subtotal,
      })),
      subtotal,
      tax_amount,
      service_charge,
      discount_amount,
      total_amount,
      payment_method: paymentMethod as Order["payment_method"],
      payment_status: "paid",
      cashier_id: user?.id ?? "user-001",
      cashier_name: user?.name ?? "Kasir",
      created_at: new Date().toISOString(),
    };

    addOrder(order);
    clearCart();
    setShowPayment(false);
    setCompletedOrder(order);
    setShowReceipt(true);
    toast.success("Pembayaran berhasil!", {
      description: `${order.order_number} — ${formatCurrency(total_amount)}`,
    });
  }, [addOrder, user]);

  const cartCount = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="pos-screen bg-background">
      {/* Top bar */}
      <header className="h-13 border-b border-border bg-card flex items-center px-4 gap-3 shrink-0 z-10">
        <Button variant="ghost" size="icon" className="w-9 h-9 shrink-0" onClick={() => router.push("/dashboard")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex-1 relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            ref={searchRef}
            placeholder="Cari produk atau SKU..."
            value={search_query}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-9 text-sm bg-muted border-0 focus:bg-background"
          />
          {search_query && (
            <button type="button" onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-muted-foreground hidden sm:block">{user?.name}</span>
          {/* Mobile cart button */}
          <Button
            variant="outline"
            size="sm"
            className="md:hidden relative gap-1.5 h-9"
            onClick={() => setShowCart(true)}
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <Badge className="absolute -top-1.5 -right-1.5 w-5 h-5 text-[10px] p-0 flex items-center justify-center">
                {cartCount}
              </Badge>
            )}
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* LEFT: Products */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Category filter */}
          <div className="flex gap-2 px-4 py-2.5 border-b border-border bg-background/80 overflow-x-auto scrollbar-none shrink-0">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
                active_category === "all"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/70"
              }`}
            >
              <Tag className="w-3 h-3" />
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
                  active_category === cat.id
                    ? "text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-muted/70"
                }`}
                style={active_category === cat.id ? { backgroundColor: cat.color } : {}}
              >
                <CategoryIcon name={cat.icon} className="w-3 h-3" />
                {cat.name}
              </button>
            ))}
          </div>

          {/* Product grid */}
          <div className="flex-1 overflow-y-auto p-4">
            {filtered_products.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-16">
                <Package className="w-12 h-12 text-muted-foreground/30 mb-3" />
                <p className="text-sm font-medium text-muted-foreground">Produk tidak ditemukan</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Coba kata kunci lain atau ubah filter kategori</p>
              </div>
            ) : (
              <>
                <p className="text-[11px] text-muted-foreground mb-3">{filtered_products.length} produk</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3">
                  {filtered_products.map((product) => (
                    <ProductCard key={product.id} product={product} onTap={handleProductTap} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* RIGHT: Cart (desktop) */}
        <div className="hidden md:flex w-80 lg:w-96 flex-col">
          <CartPanel onCheckout={() => setShowPayment(true)} />
        </div>
      </div>

      {/* Mobile cart sheet */}
      <Sheet open={showCart} onOpenChange={setShowCart}>
        <SheetContent side="right" className="p-0 w-[360px] flex flex-col">
          <SheetHeader className="sr-only">
            <SheetTitle>Pesanan</SheetTitle>
          </SheetHeader>
          <div className="flex-1 flex flex-col overflow-hidden">
            <CartPanel onCheckout={() => { setShowCart(false); setShowPayment(true); }} />
          </div>
        </SheetContent>
      </Sheet>

      {/* Modifier modal */}
      <ModifierModal
        product={selectedProduct}
        open={showModifier}
        onClose={() => { setShowModifier(false); setSelectedProduct(null); }}
        onConfirm={handleModifierConfirm}
      />

      {/* Payment modal */}
      <PaymentModal
        open={showPayment}
        onClose={() => setShowPayment(false)}
        onPaid={handlePaymentComplete}
      />

      {/* Receipt modal */}
      <ReceiptModal
        order={completedOrder}
        open={showReceipt}
        onClose={() => { setShowReceipt(false); setCompletedOrder(null); }}
      />
    </div>
  );
}
