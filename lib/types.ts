// ============================================================
// SHARED TYPES — POS SaaS Multi-Tenant
// ============================================================

export type Role = "super_admin" | "tenant_admin" | "cashier" | "manager";
export type SubscriptionPlan = "trial" | "basic" | "pro" | "enterprise";
export type SubscriptionStatus = "active" | "expired" | "cancelled" | "trial";
export type OrderStatus = "pending" | "processing" | "completed" | "void" | "refunded";
export type OrderType = "dine_in" | "take_away" | "delivery";
export type PaymentMethod = "cash" | "qris" | "debit_card" | "credit_card" | "ewallet" | "transfer";
export type PaymentStatus = "pending" | "paid" | "partial" | "refunded";

// ─── Tenant Config ───────────────────────────────────────────
export interface TenantConfig {
  theme: {
    primary_color: string;
    secondary_color: string;
    logo_url: string;
    font: string;
  };
  business: {
    name: string;
    address: string;
    phone: string;
    email: string;
    npwp: string;
    timezone: string;
    currency: string;
    operating_hours: Record<string, { open: string; close: string; closed: boolean }>;
  };
  pos: {
    default_tax_percent: number;
    service_charge_percent: number;
    receipt_header: string;
    receipt_footer: string;
    enable_table_management: boolean;
    enable_kitchen_display: boolean;
    enable_customer_display: boolean;
    quick_items: string[];
  };
  features: {
    inventory: boolean;
    loyalty_points: boolean;
    multi_outlet: boolean;
    online_ordering: boolean;
    reservations: boolean;
    kds: boolean;
  };
  payment_methods: {
    cash: boolean;
    qris: boolean;
    debit_card: boolean;
    credit_card: boolean;
    ewallet: boolean;
    midtrans_enabled: boolean;
    xendit_enabled: boolean;
  };
  printer: {
    default_printer_id: string;
    paper_size: "58mm" | "80mm";
    auto_print_receipt: boolean;
    auto_print_kitchen: boolean;
    copies: number;
  };
  loyalty: {
    points_per_rupiah: number;
    rupiah_per_point: number;
    minimum_redeem: number;
  };
}

// ─── Tenant ──────────────────────────────────────────────────
export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  owner_id: string;
  config: TenantConfig;
  subscription_plan: SubscriptionPlan;
  subscription_status: SubscriptionStatus;
  subscription_expires_at: string;
  is_active: boolean;
  created_at: string;
}

// ─── Outlet ──────────────────────────────────────────────────
export interface Outlet {
  id: string;
  tenant_id: string;
  name: string;
  address: string;
  phone: string;
  is_active: boolean;
  config: Record<string, unknown>;
}

// ─── User Profile ─────────────────────────────────────────────
export interface UserProfile {
  id: string;
  tenant_id: string;
  outlet_id: string;
  name: string;
  email: string;
  role: Role;
  pin?: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

// ─── Category ────────────────────────────────────────────────
export interface Category {
  id: string;
  tenant_id: string;
  name: string;
  icon: string;
  color: string;
  sort_order: number;
  is_active: boolean;
}

// ─── Product Modifier ────────────────────────────────────────
export interface ModifierOption {
  id: string;
  name: string;
  price: number;
}

export interface ModifierGroup {
  id: string;
  name: string;
  required: boolean;
  multiple: boolean;
  options: ModifierOption[];
}

// ─── Product ─────────────────────────────────────────────────
export interface Product {
  id: string;
  tenant_id: string;
  category_id: string;
  name: string;
  description: string;
  sku: string;
  barcode: string;
  price: number;
  cost_price: number;
  image_url: string;
  is_active: boolean;
  track_inventory: boolean;
  stock_quantity: number;
  modifiers: ModifierGroup[];
  custom_fields: Record<string, unknown>;
}

// ─── Cart Item ────────────────────────────────────────────────
export interface CartModifier {
  group_id: string;
  group_name: string;
  option_id: string;
  option_name: string;
  price: number;
}

export interface CartItem {
  cart_item_id: string;
  product_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  modifiers: CartModifier[];
  notes: string;
  subtotal: number;
}

// ─── Order ───────────────────────────────────────────────────
export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  modifiers: CartModifier[];
  notes: string;
  subtotal: number;
}

export interface Order {
  id: string;
  tenant_id: string;
  outlet_id: string;
  order_number: string;
  status: OrderStatus;
  type: OrderType;
  table_number?: string;
  customer_name?: string;
  customer_id?: string;
  items: OrderItem[];
  subtotal: number;
  tax_amount: number;
  service_charge: number;
  discount_amount: number;
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  cashier_id: string;
  cashier_name: string;
  notes?: string;
  created_at: string;
}

// ─── Customer ────────────────────────────────────────────────
export interface Customer {
  id: string;
  tenant_id: string;
  name: string;
  phone: string;
  email: string;
  loyalty_points: number;
  total_spent: number;
  visit_count: number;
  created_at: string;
}

// ─── Inventory Log ───────────────────────────────────────────
export interface InventoryLog {
  id: string;
  tenant_id: string;
  product_id: string;
  product_name: string;
  type: "in" | "out" | "adjustment";
  quantity: number;
  notes: string;
  created_by: string;
  created_at: string;
}

// ─── Dashboard Stats ─────────────────────────────────────────
export interface DashboardStats {
  today_sales: number;
  today_transactions: number;
  today_customers: number;
  today_avg_order: number;
  sales_change: number;
  transactions_change: number;
  customers_change: number;
  avg_order_change: number;
}

export interface SalesChartData {
  date: string;
  revenue: number;
  transactions: number;
}

export interface TopProduct {
  product_id: string;
  product_name: string;
  quantity_sold: number;
  revenue: number;
}

// ─── Subscription Plans ──────────────────────────────────────
export interface SubscriptionPlanDetail {
  id: SubscriptionPlan;
  name: string;
  price: number;
  period: string;
  features: string[];
  limits: {
    outlets: number;
    products: number;
  };
}

// ─── Auth ─────────────────────────────────────────────────────
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  tenant_id: string;
  tenant: Tenant;
  profile: UserProfile;
}

// ─── Report ──────────────────────────────────────────────────
export interface SalesReport {
  date: string;
  total_revenue: number;
  total_transactions: number;
  total_items_sold: number;
  avg_order_value: number;
  payment_breakdown: Record<PaymentMethod, number>;
}

export interface ProductReport {
  product_id: string;
  product_name: string;
  category: string;
  quantity_sold: number;
  revenue: number;
  profit: number;
}
