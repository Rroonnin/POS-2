"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AuthUser, CartItem, CartModifier, OrderType, Category, Product,
  Tenant, UserProfile, Order, Customer,
} from "./types";
import {
  DEMO_TENANT, DEMO_USERS, DEMO_CATEGORIES, DEMO_PRODUCTS,
  DEMO_ORDERS, DEMO_CUSTOMERS,
} from "./mock-data";

// ─── AUTH STORE ───────────────────────────────────────────────
interface AuthStore {
  user: UserProfile | null;
  tenant: Tenant | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  pinLogin: (pin: string) => Promise<boolean>;
  logout: () => void;
  updateTenant: (tenant: Tenant) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      tenant: null,
      isAuthenticated: false,

      login: async (email, password) => {
        // Demo: accept any password for demo accounts
        const found = DEMO_USERS.find((u) => u.email === email);
        if (!found) return false;
        set({ user: found, tenant: DEMO_TENANT, isAuthenticated: true });
        return true;
      },

      pinLogin: async (pin) => {
        const found = DEMO_USERS.find((u) => u.pin === pin && u.role !== "super_admin");
        if (!found) return false;
        set({ user: found, tenant: DEMO_TENANT, isAuthenticated: true });
        return true;
      },

      logout: () => set({ user: null, tenant: null, isAuthenticated: false }),

      updateTenant: (tenant) => set({ tenant }),
    }),
    { name: "pos-auth" }
  )
);

// ─── CART STORE ───────────────────────────────────────────────
interface CartStore {
  items: CartItem[];
  order_type: OrderType;
  table_number: string;
  customer_name: string;
  customer_id: string;
  notes: string;
  discount_amount: number;
  discount_type: "fixed" | "percent";
  // computed
  subtotal: number;
  tax_amount: number;
  service_charge: number;
  total_amount: number;
  // actions
  addItem: (product: Product, modifiers: CartModifier[], notes: string) => void;
  updateQuantity: (cart_item_id: string, quantity: number) => void;
  removeItem: (cart_item_id: string) => void;
  clearCart: () => void;
  setOrderType: (type: OrderType) => void;
  setTableNumber: (num: string) => void;
  setCustomer: (name: string, id: string) => void;
  setNotes: (notes: string) => void;
  setDiscount: (amount: number, type: "fixed" | "percent") => void;
  recalculate: () => void;
}

const TAX_RATE = 0.11;
const SERVICE_RATE = 0.05;

function computeTotals(items: CartItem[], discount_amount: number, discount_type: "fixed" | "percent") {
  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
  const disc = discount_type === "percent" ? (subtotal * discount_amount) / 100 : discount_amount;
  const taxable = subtotal - disc;
  const tax = Math.round(taxable * TAX_RATE);
  const service = Math.round(taxable * SERVICE_RATE);
  const total = taxable + tax + service;
  return { subtotal, tax_amount: tax, service_charge: service, total_amount: total };
}

export const useCartStore = create<CartStore>()((set, get) => ({
  items: [],
  order_type: "dine_in",
  table_number: "",
  customer_name: "",
  customer_id: "",
  notes: "",
  discount_amount: 0,
  discount_type: "fixed",
  subtotal: 0,
  tax_amount: 0,
  service_charge: 0,
  total_amount: 0,

  addItem: (product, modifiers, notes) => {
    const modifier_price = modifiers.reduce((s, m) => s + m.price, 0);
    const unit_price = product.price + modifier_price;
    // Check if same product with same modifiers exists
    const existing = get().items.find(
      (i) =>
        i.product_id === product.id &&
        JSON.stringify(i.modifiers) === JSON.stringify(modifiers) &&
        i.notes === notes
    );
    let newItems: CartItem[];
    if (existing) {
      newItems = get().items.map((i) =>
        i.cart_item_id === existing.cart_item_id
          ? { ...i, quantity: i.quantity + 1, subtotal: (i.quantity + 1) * i.unit_price }
          : i
      );
    } else {
      const newItem: CartItem = {
        cart_item_id: `ci-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        product_id: product.id,
        product_name: product.name,
        unit_price,
        quantity: 1,
        modifiers,
        notes,
        subtotal: unit_price,
      };
      newItems = [...get().items, newItem];
    }
    const totals = computeTotals(newItems, get().discount_amount, get().discount_type);
    set({ items: newItems, ...totals });
  },

  updateQuantity: (cart_item_id, quantity) => {
    if (quantity <= 0) {
      get().removeItem(cart_item_id);
      return;
    }
    const newItems = get().items.map((i) =>
      i.cart_item_id === cart_item_id ? { ...i, quantity, subtotal: quantity * i.unit_price } : i
    );
    const totals = computeTotals(newItems, get().discount_amount, get().discount_type);
    set({ items: newItems, ...totals });
  },

  removeItem: (cart_item_id) => {
    const newItems = get().items.filter((i) => i.cart_item_id !== cart_item_id);
    const totals = computeTotals(newItems, get().discount_amount, get().discount_type);
    set({ items: newItems, ...totals });
  },

  clearCart: () =>
    set({ items: [], order_type: "dine_in", table_number: "", customer_name: "", customer_id: "", notes: "", discount_amount: 0, subtotal: 0, tax_amount: 0, service_charge: 0, total_amount: 0 }),

  setOrderType: (type) => set({ order_type: type }),
  setTableNumber: (num) => set({ table_number: num }),
  setCustomer: (name, id) => set({ customer_name: name, customer_id: id }),
  setNotes: (notes) => set({ notes }),
  setDiscount: (amount, type) => {
    const totals = computeTotals(get().items, amount, type);
    set({ discount_amount: amount, discount_type: type, ...totals });
  },
  recalculate: () => {
    const totals = computeTotals(get().items, get().discount_amount, get().discount_type);
    set(totals);
  },
}));

// ─── POS STORE ────────────────────────────────────────────────
interface PosStore {
  active_category: string;
  search_query: string;
  is_offline: boolean;
  categories: Category[];
  products: Product[];
  filtered_products: Product[];
  setActiveCategory: (id: string) => void;
  setSearchQuery: (q: string) => void;
  loadData: () => void;
}

export const usePosStore = create<PosStore>()((set, get) => ({
  active_category: "all",
  search_query: "",
  is_offline: false,
  categories: DEMO_CATEGORIES,
  products: DEMO_PRODUCTS,
  filtered_products: DEMO_PRODUCTS,

  setActiveCategory: (id) => {
    const { products, search_query } = get();
    const filtered = products.filter((p) => {
      const catMatch = id === "all" || p.category_id === id;
      const searchMatch = !search_query || p.name.toLowerCase().includes(search_query.toLowerCase());
      return catMatch && searchMatch && p.is_active;
    });
    set({ active_category: id, filtered_products: filtered });
  },

  setSearchQuery: (q) => {
    const { products, active_category } = get();
    const filtered = products.filter((p) => {
      const catMatch = active_category === "all" || p.category_id === active_category;
      const searchMatch = !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.includes(q);
      return catMatch && searchMatch && p.is_active;
    });
    set({ search_query: q, filtered_products: filtered });
  },

  loadData: () => {
    const storedProducts = localStorage.getItem("pos-products");
    const storedCategories = localStorage.getItem("pos-categories");
    const products = storedProducts ? JSON.parse(storedProducts) : DEMO_PRODUCTS;
    const categories = storedCategories ? JSON.parse(storedCategories) : DEMO_CATEGORIES;
    set({ products, categories, filtered_products: products });
  },
}));

// ─── DATA STORE ───────────────────────────────────────────────
interface DataStore {
  orders: Order[];
  customers: Customer[];
  products: Product[];
  categories: Category[];
  addOrder: (order: Order) => void;
  updateOrderStatus: (id: string, status: Order["status"]) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  loadAll: () => void;
}

function getStored<T>(key: string, fallback: T[]): T[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStored<T>(key: string, data: T[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(data));
}

export const useDataStore = create<DataStore>()((set, get) => ({
  orders: DEMO_ORDERS,
  customers: DEMO_CUSTOMERS,
  products: DEMO_PRODUCTS,
  categories: DEMO_CATEGORIES,

  addOrder: (order) => {
    const orders = [...get().orders, order];
    saveStored("pos-orders", orders);
    set({ orders });
  },

  updateOrderStatus: (id, status) => {
    const orders = get().orders.map((o) => (o.id === id ? { ...o, status } : o));
    saveStored("pos-orders", orders);
    set({ orders });
  },

  addProduct: (product) => {
    const products = [...get().products, product];
    saveStored("pos-products", products);
    set({ products });
  },

  updateProduct: (id, updates) => {
    const products = get().products.map((p) => (p.id === id ? { ...p, ...updates } : p));
    saveStored("pos-products", products);
    set({ products });
  },

  deleteProduct: (id) => {
    const products = get().products.filter((p) => p.id !== id);
    saveStored("pos-products", products);
    set({ products });
  },

  addCategory: (category) => {
    const categories = [...get().categories, category];
    saveStored("pos-categories", categories);
    set({ categories });
  },

  updateCategory: (id, updates) => {
    const categories = get().categories.map((c) => (c.id === id ? { ...c, ...updates } : c));
    saveStored("pos-categories", categories);
    set({ categories });
  },

  deleteCategory: (id) => {
    const categories = get().categories.filter((c) => c.id !== id);
    saveStored("pos-categories", categories);
    set({ categories });
  },

  addCustomer: (customer) => {
    const customers = [...get().customers, customer];
    saveStored("pos-customers", customers);
    set({ customers });
  },

  updateCustomer: (id, updates) => {
    const customers = get().customers.map((c) => (c.id === id ? { ...c, ...updates } : c));
    saveStored("pos-customers", customers);
    set({ customers });
  },

  loadAll: () => {
    set({
      orders: getStored("pos-orders", DEMO_ORDERS),
      customers: getStored("pos-customers", DEMO_CUSTOMERS),
      products: getStored("pos-products", DEMO_PRODUCTS),
      categories: getStored("pos-categories", DEMO_CATEGORIES),
    });
  },
}));
