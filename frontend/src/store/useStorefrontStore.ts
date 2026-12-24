import { create } from 'zustand';
import { fetchPublicMastersApi } from '@/services/admin.service';
import {
  fetchStoreSettingsApi,
  type StoreSettingsData,
} from '@/services/cms.service';
import type {
  CartItem,
  CategoryFilter,
  Product,
  PublicMastersData,
} from '@/types';

const STORAGE_KEYS = {
  CART: 'saturn_light_cart_v1',
  THEME: 'saturn_light_theme_v1',
};

function readInitialTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function readInitialCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.CART);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

function persistCart(cart: CartItem[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  } catch {
    // ignore storage errors
  }
}

interface StorefrontState {
  theme: 'dark' | 'light';
  cart: CartItem[];
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  checkoutOverride: CartItem[] | null;
  activeCategory: CategoryFilter;
  searchQuery: string;
  couponCode: string;
  toastMessage: string | null;
  siteMasters: PublicMastersData | null;
  storeSettings: StoreSettingsData | null;

  initTheme: () => void;
  toggleTheme: () => void;
  loadSiteMasters: () => Promise<void>;
  loadStoreSettings: () => Promise<void>;
  setActiveCategory: (category: CategoryFilter) => void;
  setSearchQuery: (query: string) => void;
  setCouponCode: (code: string) => void;
  clearCoupon: () => void;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, showFeedback?: boolean) => void;
  updateCartQty: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  openCheckout: (singleProduct?: Product | null) => void;
  closeCheckout: () => void;
  showToast: (message: string) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useStorefrontStore = create<StorefrontState>((set, get) => ({
  theme: readInitialTheme(),
  cart: readInitialCart(),
  isCartOpen: false,
  isCheckoutOpen: false,
  checkoutOverride: null,
  activeCategory: 'All',
  searchQuery: '',
  couponCode: '',
  toastMessage: null,
  siteMasters: null,
  storeSettings: null,

  initTheme: () => {
    const theme = get().theme;
    document.documentElement.setAttribute('data-theme', theme);
  },

  loadSiteMasters: async () => {
    try {
      const data = await fetchPublicMastersApi();
      set({ siteMasters: data });
    } catch {
      // keep fallback if offline
    }
  },

  loadStoreSettings: async () => {
    try {
      const data = await fetchStoreSettingsApi();
      set({ storeSettings: data });
    } catch {
      // keep fallback if offline
    }
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, next);
    } catch {
      // ignore storage errors
    }
    set({ theme: next });
  },

  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),

  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),

  addToCart: (product, showFeedback = true) => {
    const current = get().cart;
    const existing = current.find((item) => item.id === product.id);
    const nextCart = existing
      ? current.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        )
      : [
          ...current,
          {
            id: product.id,
            name: product.name,
            price: product.discountedPrice ?? product.price,
            image: product.image,
            qty: 1,
          },
        ];

    persistCart(nextCart);
    set({ cart: nextCart });

    if (showFeedback) {
      get().showToast(`Added "${product.name}" to cart`);
    }
  },

  updateCartQty: (productId, delta) => {
    const nextCart = get()
      .cart.map((item) =>
        item.id === productId ? { ...item, qty: item.qty + delta } : item,
      )
      .filter((item) => item.qty > 0);

    persistCart(nextCart);
    set({ cart: nextCart });
  },

  removeFromCart: (productId) => {
    const nextCart = get().cart.filter((item) => item.id !== productId);
    persistCart(nextCart);
    set({ cart: nextCart });
  },

  clearCart: () => {
    persistCart([]);
    set({ cart: [], couponCode: '' });
  },

  setCouponCode: (couponCode) => set({ couponCode: couponCode.trim().toUpperCase() }),

  clearCoupon: () => set({ couponCode: '' }),

  openCheckout: (singleProduct = null) => {
    if (singleProduct) {
      set({
        isCartOpen: false,
        isCheckoutOpen: true,
        checkoutOverride: [
          {
            id: singleProduct.id,
            name: singleProduct.name,
            price: singleProduct.discountedPrice ?? singleProduct.price,
            image: singleProduct.image,
            qty: 1,
          },
        ],
      });
      return;
    }

    if (get().cart.length === 0) {
      get().showToast('Your cart is empty.');
      return;
    }

    set({
      isCartOpen: false,
      isCheckoutOpen: true,
      checkoutOverride: null,
    });
  },

  closeCheckout: () =>
    set({
      isCheckoutOpen: false,
      checkoutOverride: null,
    }),

  showToast: (message) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toastMessage: message });
    toastTimer = setTimeout(() => {
      set({ toastMessage: null });
    }, 2600);
  },
}));
