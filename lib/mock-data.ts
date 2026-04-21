import type {
  Tenant, TenantConfig, UserProfile, Category, Product,
  Order, Customer, SalesChartData, TopProduct, DashboardStats,
} from "./types";

// ─── Default Config ───────────────────────────────────────────
export const DEFAULT_CONFIG: TenantConfig = {
  theme: {
    primary_color: "#6366f1",
    secondary_color: "#8b5cf6",
    logo_url: "",
    font: "Inter",
  },
  business: {
    name: "Kafe Nusantara",
    address: "Jl. Sudirman No. 12, Jakarta Selatan",
    phone: "021-555-1234",
    email: "info@kafenusantara.id",
    npwp: "12.345.678.9-012.345",
    timezone: "Asia/Jakarta",
    currency: "IDR",
    operating_hours: {
      monday:    { open: "08:00", close: "22:00", closed: false },
      tuesday:   { open: "08:00", close: "22:00", closed: false },
      wednesday: { open: "08:00", close: "22:00", closed: false },
      thursday:  { open: "08:00", close: "22:00", closed: false },
      friday:    { open: "08:00", close: "22:00", closed: false },
      saturday:  { open: "08:00", close: "22:00", closed: false },
      sunday:    { open: "08:00", close: "22:00", closed: true },
    },
  },
  pos: {
    default_tax_percent: 11,
    service_charge_percent: 5,
    receipt_header: "Terima kasih telah mengunjungi kami",
    receipt_footer: "Selamat datang kembali!",
    enable_table_management: true,
    enable_kitchen_display: false,
    enable_customer_display: false,
    quick_items: [],
  },
  features: {
    inventory: true,
    loyalty_points: true,
    multi_outlet: false,
    online_ordering: false,
    reservations: false,
    kds: false,
  },
  payment_methods: {
    cash: true,
    qris: true,
    debit_card: true,
    credit_card: false,
    ewallet: true,
    midtrans_enabled: false,
    xendit_enabled: false,
  },
  printer: {
    default_printer_id: "",
    paper_size: "80mm",
    auto_print_receipt: true,
    auto_print_kitchen: false,
    copies: 1,
  },
  loyalty: {
    points_per_rupiah: 1,
    rupiah_per_point: 100,
    minimum_redeem: 1000,
  },
};

// ─── Demo Tenant ─────────────────────────────────────────────
export const DEMO_TENANT: Tenant = {
  id: "tenant-001",
  name: "Kafe Nusantara",
  subdomain: "kafenusantara",
  owner_id: "user-001",
  config: DEFAULT_CONFIG,
  subscription_plan: "pro",
  subscription_status: "active",
  subscription_expires_at: "2025-12-31T23:59:59Z",
  is_active: true,
  created_at: "2024-01-15T08:00:00Z",
};

// ─── Demo Users ───────────────────────────────────────────────
export const DEMO_USERS: UserProfile[] = [
  {
    id: "user-001",
    tenant_id: "tenant-001",
    outlet_id: "outlet-001",
    name: "Andi Pratama",
    email: "admin@kafenusantara.id",
    role: "tenant_admin",
    pin: "123456",
    avatar_url: "",
    is_active: true,
    created_at: "2024-01-15T08:00:00Z",
  },
  {
    id: "user-002",
    tenant_id: "tenant-001",
    outlet_id: "outlet-001",
    name: "Siti Rahayu",
    email: "kasir1@kafenusantara.id",
    role: "cashier",
    pin: "654321",
    avatar_url: "",
    is_active: true,
    created_at: "2024-02-01T08:00:00Z",
  },
  {
    id: "user-003",
    tenant_id: "tenant-001",
    outlet_id: "outlet-001",
    name: "Budi Santoso",
    email: "manager@kafenusantara.id",
    role: "manager",
    pin: "111222",
    avatar_url: "",
    is_active: true,
    created_at: "2024-02-10T08:00:00Z",
  },
  {
    id: "super-001",
    tenant_id: "",
    outlet_id: "",
    name: "Super Admin",
    email: "superadmin@possaas.id",
    role: "super_admin",
    pin: "999999",
    avatar_url: "",
    is_active: true,
    created_at: "2024-01-01T00:00:00Z",
  },
];

// ─── Demo Categories ──────────────────────────────────────────
export const DEMO_CATEGORIES: Category[] = [
  { id: "cat-001", tenant_id: "tenant-001", name: "Minuman Panas", icon: "Coffee", color: "#f59e0b", sort_order: 1, is_active: true },
  { id: "cat-002", tenant_id: "tenant-001", name: "Minuman Dingin", icon: "GlassWater", color: "#3b82f6", sort_order: 2, is_active: true },
  { id: "cat-003", tenant_id: "tenant-001", name: "Makanan Berat", icon: "UtensilsCrossed", color: "#ef4444", sort_order: 3, is_active: true },
  { id: "cat-004", tenant_id: "tenant-001", name: "Cemilan", icon: "Cookie", color: "#8b5cf6", sort_order: 4, is_active: true },
  { id: "cat-005", tenant_id: "tenant-001", name: "Dessert", icon: "IceCream", color: "#ec4899", sort_order: 5, is_active: true },
  { id: "cat-006", tenant_id: "tenant-001", name: "Paket Hemat", icon: "Package", color: "#10b981", sort_order: 6, is_active: true },
];

// ─── Demo Products ────────────────────────────────────────────
export const DEMO_PRODUCTS: Product[] = [
  {
    id: "prod-001", tenant_id: "tenant-001", category_id: "cat-001",
    name: "Kopi Hitam", description: "Kopi robusta pilihan, diseduh manual", sku: "KP001", barcode: "8991234000001",
    price: 18000, cost_price: 6000, image_url: "", is_active: true, track_inventory: false, stock_quantity: 999,
    modifiers: [
      { id: "mod-001", name: "Ukuran", required: true, multiple: false, options: [
        { id: "opt-001", name: "Small", price: 0 }, { id: "opt-002", name: "Regular", price: 3000 }, { id: "opt-003", name: "Large", price: 6000 },
      ]},
      { id: "mod-002", name: "Suhu", required: true, multiple: false, options: [
        { id: "opt-004", name: "Panas", price: 0 }, { id: "opt-005", name: "Hangat", price: 0 },
      ]},
      { id: "mod-003", name: "Extra", required: false, multiple: true, options: [
        { id: "opt-006", name: "Extra Shot", price: 5000 }, { id: "opt-007", name: "Susu", price: 4000 }, { id: "opt-008", name: "Gula Aren", price: 3000 },
      ]},
    ],
    custom_fields: {},
  },
  {
    id: "prod-002", tenant_id: "tenant-001", category_id: "cat-001",
    name: "Cappuccino", description: "Espresso dengan milk foam lembut", sku: "KP002", barcode: "8991234000002",
    price: 28000, cost_price: 10000, image_url: "", is_active: true, track_inventory: false, stock_quantity: 999,
    modifiers: [
      { id: "mod-004", name: "Ukuran", required: true, multiple: false, options: [
        { id: "opt-009", name: "Regular", price: 0 }, { id: "opt-010", name: "Large", price: 5000 },
      ]},
      { id: "mod-005", name: "Suhu", required: false, multiple: false, options: [
        { id: "opt-011", name: "Panas", price: 0 }, { id: "opt-012", name: "Iced", price: 3000 },
      ]},
    ],
    custom_fields: {},
  },
  {
    id: "prod-003", tenant_id: "tenant-001", category_id: "cat-002",
    name: "Es Teh Manis", description: "Teh hitam segar dengan es batu", sku: "MN001", barcode: "8991234000003",
    price: 12000, cost_price: 3000, image_url: "", is_active: true, track_inventory: false, stock_quantity: 999,
    modifiers: [],
    custom_fields: {},
  },
  {
    id: "prod-004", tenant_id: "tenant-001", category_id: "cat-002",
    name: "Matcha Latte", description: "Matcha premium Jepang dengan susu fresh", sku: "MN002", barcode: "8991234000004",
    price: 35000, cost_price: 14000, image_url: "", is_active: true, track_inventory: true, stock_quantity: 45,
    modifiers: [
      { id: "mod-006", name: "Level Manis", required: true, multiple: false, options: [
        { id: "opt-013", name: "0%", price: 0 }, { id: "opt-014", name: "50%", price: 0 }, { id: "opt-015", name: "100%", price: 0 },
      ]},
    ],
    custom_fields: {},
  },
  {
    id: "prod-005", tenant_id: "tenant-001", category_id: "cat-003",
    name: "Nasi Goreng Spesial", description: "Nasi goreng dengan topping ayam, telur, & kerupuk", sku: "MK001", barcode: "8991234000005",
    price: 45000, cost_price: 18000, image_url: "", is_active: true, track_inventory: false, stock_quantity: 999,
    modifiers: [
      { id: "mod-007", name: "Level Pedas", required: true, multiple: false, options: [
        { id: "opt-016", name: "Tidak Pedas", price: 0 }, { id: "opt-017", name: "Pedas Sedang", price: 0 }, { id: "opt-018", name: "Pedas Banget", price: 0 },
      ]},
      { id: "mod-008", name: "Tambahan", required: false, multiple: true, options: [
        { id: "opt-019", name: "Extra Telur", price: 5000 }, { id: "opt-020", name: "Extra Ayam", price: 10000 },
      ]},
    ],
    custom_fields: {},
  },
  {
    id: "prod-006", tenant_id: "tenant-001", category_id: "cat-003",
    name: "Mie Goreng Ayam", description: "Mie goreng telur dengan potongan ayam kampung", sku: "MK002", barcode: "8991234000006",
    price: 40000, cost_price: 15000, image_url: "", is_active: true, track_inventory: false, stock_quantity: 999,
    modifiers: [],
    custom_fields: {},
  },
  {
    id: "prod-007", tenant_id: "tenant-001", category_id: "cat-004",
    name: "Kentang Goreng", description: "Crispy french fries dengan saus pilihan", sku: "CM001", barcode: "8991234000007",
    price: 22000, cost_price: 8000, image_url: "", is_active: true, track_inventory: true, stock_quantity: 30,
    modifiers: [
      { id: "mod-009", name: "Saus", required: false, multiple: true, options: [
        { id: "opt-021", name: "Saus Sambal", price: 0 }, { id: "opt-022", name: "Saus Mayo", price: 2000 }, { id: "opt-023", name: "Saus Keju", price: 3000 },
      ]},
    ],
    custom_fields: {},
  },
  {
    id: "prod-008", tenant_id: "tenant-001", category_id: "cat-005",
    name: "Brownies Coklat", description: "Brownies fudge lembut dengan taburan choco chips", sku: "DS001", barcode: "8991234000008",
    price: 25000, cost_price: 9000, image_url: "", is_active: true, track_inventory: true, stock_quantity: 20,
    modifiers: [],
    custom_fields: {},
  },
  {
    id: "prod-009", tenant_id: "tenant-001", category_id: "cat-005",
    name: "Ice Cream Vanilla", description: "Es krim premium rasa vanilla asli", sku: "DS002", barcode: "8991234000009",
    price: 18000, cost_price: 6000, image_url: "", is_active: true, track_inventory: true, stock_quantity: 50,
    modifiers: [
      { id: "mod-010", name: "Topping", required: false, multiple: true, options: [
        { id: "opt-024", name: "Chocolate Sauce", price: 3000 }, { id: "opt-025", name: "Strawberry Jam", price: 3000 }, { id: "opt-026", name: "Whipped Cream", price: 4000 },
      ]},
    ],
    custom_fields: {},
  },
  {
    id: "prod-010", tenant_id: "tenant-001", category_id: "cat-006",
    name: "Paket Hemat A", description: "Nasi Goreng + Es Teh Manis", sku: "PK001", barcode: "8991234000010",
    price: 52000, cost_price: 20000, image_url: "", is_active: true, track_inventory: false, stock_quantity: 999,
    modifiers: [],
    custom_fields: {},
  },
];

// ─── Demo Customers ───────────────────────────────────────────
export const DEMO_CUSTOMERS: Customer[] = [
  { id: "cust-001", tenant_id: "tenant-001", name: "Reza Mahendra", phone: "081234567890", email: "reza@email.com", loyalty_points: 2500, total_spent: 875000, visit_count: 24, created_at: "2024-03-01T10:00:00Z" },
  { id: "cust-002", tenant_id: "tenant-001", name: "Dewi Kusuma", phone: "082345678901", email: "dewi@email.com", loyalty_points: 1200, total_spent: 430000, visit_count: 12, created_at: "2024-03-15T14:00:00Z" },
  { id: "cust-003", tenant_id: "tenant-001", name: "Fikri Hakim", phone: "083456789012", email: "fikri@email.com", loyalty_points: 4800, total_spent: 1650000, visit_count: 45, created_at: "2024-02-20T09:00:00Z" },
  { id: "cust-004", tenant_id: "tenant-001", name: "Lina Wijaya", phone: "084567890123", email: "lina@email.com", loyalty_points: 750, total_spent: 265000, visit_count: 8, created_at: "2024-04-01T11:00:00Z" },
  { id: "cust-005", tenant_id: "tenant-001", name: "Hendra Setiawan", phone: "085678901234", email: "hendra@email.com", loyalty_points: 3100, total_spent: 1085000, visit_count: 31, created_at: "2024-02-10T16:00:00Z" },
];

// ─── Demo Orders ──────────────────────────────────────────────
export const generateOrderNumber = (): string => {
  const now = new Date();
  const prefix = "ORD";
  const date = now.toISOString().slice(2, 10).replace(/-/g, "");
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `${prefix}-${date}-${rand}`;
};

export const DEMO_ORDERS: Order[] = [
  {
    id: "ord-001", tenant_id: "tenant-001", outlet_id: "outlet-001",
    order_number: "ORD-240420-1001", status: "completed", type: "dine_in",
    table_number: "5", customer_name: "Reza Mahendra", customer_id: "cust-001",
    items: [
      { id: "oi-001", order_id: "ord-001", product_id: "prod-001", product_name: "Kopi Hitam", quantity: 2, unit_price: 18000, modifiers: [{ group_id: "mod-001", group_name: "Ukuran", option_id: "opt-002", option_name: "Regular", price: 3000 }], notes: "", subtotal: 42000 },
      { id: "oi-002", order_id: "ord-001", product_id: "prod-005", product_name: "Nasi Goreng Spesial", quantity: 1, unit_price: 45000, modifiers: [], notes: "Tidak pakai bawang", subtotal: 45000 },
    ],
    subtotal: 87000, tax_amount: 9570, service_charge: 4350, discount_amount: 0, total_amount: 100920,
    payment_method: "cash", payment_status: "paid",
    cashier_id: "user-002", cashier_name: "Siti Rahayu",
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "ord-002", tenant_id: "tenant-001", outlet_id: "outlet-001",
    order_number: "ORD-240420-1002", status: "completed", type: "take_away",
    customer_name: "Walk-in", items: [
      { id: "oi-003", order_id: "ord-002", product_id: "prod-002", product_name: "Cappuccino", quantity: 1, unit_price: 28000, modifiers: [], notes: "", subtotal: 28000 },
      { id: "oi-004", order_id: "ord-002", product_id: "prod-007", product_name: "Kentang Goreng", quantity: 1, unit_price: 22000, modifiers: [], notes: "", subtotal: 22000 },
    ],
    subtotal: 50000, tax_amount: 5500, service_charge: 2500, discount_amount: 5000, total_amount: 53000,
    payment_method: "qris", payment_status: "paid",
    cashier_id: "user-002", cashier_name: "Siti Rahayu",
    created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: "ord-003", tenant_id: "tenant-001", outlet_id: "outlet-001",
    order_number: "ORD-240420-1003", status: "processing", type: "dine_in",
    table_number: "3", customer_name: "Dewi Kusuma", customer_id: "cust-002",
    items: [
      { id: "oi-005", order_id: "ord-003", product_id: "prod-004", product_name: "Matcha Latte", quantity: 2, unit_price: 35000, modifiers: [], notes: "", subtotal: 70000 },
    ],
    subtotal: 70000, tax_amount: 7700, service_charge: 3500, discount_amount: 0, total_amount: 81200,
    payment_method: "debit_card", payment_status: "paid",
    cashier_id: "user-002", cashier_name: "Siti Rahayu",
    created_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  },
  {
    id: "ord-004", tenant_id: "tenant-001", outlet_id: "outlet-001",
    order_number: "ORD-240420-1004", status: "completed", type: "take_away",
    customer_name: "Walk-in",
    items: [
      { id: "oi-006", order_id: "ord-004", product_id: "prod-010", product_name: "Paket Hemat A", quantity: 2, unit_price: 52000, modifiers: [], notes: "", subtotal: 104000 },
    ],
    subtotal: 104000, tax_amount: 11440, service_charge: 5200, discount_amount: 10000, total_amount: 110640,
    payment_method: "ewallet", payment_status: "paid",
    cashier_id: "user-002", cashier_name: "Siti Rahayu",
    created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    id: "ord-005", tenant_id: "tenant-001", outlet_id: "outlet-001",
    order_number: "ORD-240419-0989", status: "void", type: "dine_in",
    table_number: "8", customer_name: "Walk-in",
    items: [
      { id: "oi-007", order_id: "ord-005", product_id: "prod-003", product_name: "Es Teh Manis", quantity: 3, unit_price: 12000, modifiers: [], notes: "", subtotal: 36000 },
    ],
    subtotal: 36000, tax_amount: 3960, service_charge: 1800, discount_amount: 0, total_amount: 41760,
    payment_method: "cash", payment_status: "refunded",
    cashier_id: "user-002", cashier_name: "Siti Rahayu",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString(),
  },
];

// ─── Dashboard Stats ──────────────────────────────────────────
export const DEMO_STATS: DashboardStats = {
  today_sales: 1842500,
  today_transactions: 47,
  today_customers: 38,
  today_avg_order: 39200,
  sales_change: 12.5,
  transactions_change: 8.3,
  customers_change: 5.2,
  avg_order_change: 3.8,
};

export const DEMO_SALES_CHART: SalesChartData[] = [
  { date: "Sen", revenue: 1250000, transactions: 32 },
  { date: "Sel", revenue: 980000,  transactions: 25 },
  { date: "Rab", revenue: 1580000, transactions: 41 },
  { date: "Kam", revenue: 1320000, transactions: 34 },
  { date: "Jum", revenue: 1890000, transactions: 49 },
  { date: "Sab", revenue: 2340000, transactions: 60 },
  { date: "Min", revenue: 1842500, transactions: 47 },
];

export const DEMO_TOP_PRODUCTS: TopProduct[] = [
  { product_id: "prod-001", product_name: "Kopi Hitam", quantity_sold: 142, revenue: 2556000 },
  { product_id: "prod-005", product_name: "Nasi Goreng Spesial", quantity_sold: 98, revenue: 4410000 },
  { product_id: "prod-002", product_name: "Cappuccino", quantity_sold: 87, revenue: 2436000 },
  { product_id: "prod-004", product_name: "Matcha Latte", quantity_sold: 76, revenue: 2660000 },
  { product_id: "prod-010", product_name: "Paket Hemat A", quantity_sold: 65, revenue: 3380000 },
];

// ─── Subscription Plans ───────────────────────────────────────
export const SUBSCRIPTION_PLANS = [
  {
    id: "trial",
    name: "Trial",
    price: 0,
    period: "14 hari",
    features: ["1 outlet", "Maks. 50 produk", "Fitur dasar POS", "Laporan harian", "Support email"],
    limits: { outlets: 1, products: 50 },
  },
  {
    id: "basic",
    name: "Basic",
    price: 99000,
    period: "bulan",
    features: ["1 outlet", "Produk unlimited", "Semua fitur POS", "Laporan lengkap", "Manajemen stok", "Support email"],
    limits: { outlets: 1, products: -1 },
  },
  {
    id: "pro",
    name: "Pro",
    price: 199000,
    period: "bulan",
    features: ["3 outlet", "Produk unlimited", "Semua fitur Basic", "Laporan advanced", "Program loyalti", "Manajemen meja", "Support prioritas"],
    limits: { outlets: 3, products: -1 },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 499000,
    period: "bulan",
    features: ["Outlet unlimited", "Produk unlimited", "Semua fitur Pro", "API access", "Custom branding", "Dedicated support", "SLA 99.9%"],
    limits: { outlets: -1, products: -1 },
  },
];

// ─── Demo Multi-tenant list ───────────────────────────────────
export const DEMO_TENANTS: Tenant[] = [
  DEMO_TENANT,
  {
    id: "tenant-002", name: "Warung Pak Joko", subdomain: "warungpakjoko",
    owner_id: "user-010", config: { ...DEFAULT_CONFIG, business: { ...DEFAULT_CONFIG.business, name: "Warung Pak Joko" } },
    subscription_plan: "basic", subscription_status: "active",
    subscription_expires_at: "2025-06-30T23:59:59Z", is_active: true,
    created_at: "2024-02-20T08:00:00Z",
  },
  {
    id: "tenant-003", name: "Bakery Cantik", subdomain: "bakerycantik",
    owner_id: "user-011", config: { ...DEFAULT_CONFIG, business: { ...DEFAULT_CONFIG.business, name: "Bakery Cantik" } },
    subscription_plan: "trial", subscription_status: "trial",
    subscription_expires_at: "2024-05-10T23:59:59Z", is_active: true,
    created_at: "2024-04-26T08:00:00Z",
  },
  {
    id: "tenant-004", name: "Restoran Bahagia", subdomain: "restbahagia",
    owner_id: "user-012", config: { ...DEFAULT_CONFIG, business: { ...DEFAULT_CONFIG.business, name: "Restoran Bahagia" } },
    subscription_plan: "enterprise", subscription_status: "active",
    subscription_expires_at: "2025-12-31T23:59:59Z", is_active: true,
    created_at: "2024-01-05T08:00:00Z",
  },
  {
    id: "tenant-005", name: "Toko Kelontong Maju", subdomain: "tokomaju",
    owner_id: "user-013", config: { ...DEFAULT_CONFIG, business: { ...DEFAULT_CONFIG.business, name: "Toko Kelontong Maju" } },
    subscription_plan: "basic", subscription_status: "expired",
    subscription_expires_at: "2024-03-31T23:59:59Z", is_active: false,
    created_at: "2024-01-20T08:00:00Z",
  },
];
