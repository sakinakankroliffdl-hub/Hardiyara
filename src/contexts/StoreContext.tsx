import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  RIBBON_SHADES,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_PRODUCTS,
  SEED_SETTINGS,
} from '../data/seedCatalog';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import { getVariationEffectivePrice, isValidSafeUrl } from '../lib/formatters';
import type {
  CartItem,
  Category,
  Coupon,
  GiftPersonalization,
  Product,
  ProductVariation,
  StoreSettings,
} from '../types/ecommerce';
import { useAuth } from './AuthContext';

const LOCAL_CART_KEY = 'hadiyara_cart_v1';
const LOCAL_COUPON_KEY = 'hadiyara_coupon_v1';
const LOCAL_GIFT_KEY = 'hadiyara_gift_v1';

const DEFAULT_GIFT_OPTIONS: GiftPersonalization = {
  isGiftWrapped: true,
  ribbonColor: RIBBON_SHADES[0].name,
  giftMessage: '',
};

interface StoreContextValue {
  products: Product[];
  publishedProducts: Product[];
  categories: Category[];
  settings: StoreSettings;
  catalogLoading: boolean;
  isSeededInDb: boolean;
  cart: CartItem[];
  giftOptions: GiftPersonalization;
  setGiftOptions: (next: Partial<GiftPersonalization>) => void;
  appliedCoupon: Coupon | null;
  couponError: string | null;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  cartCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  addToCart: (product: Product, variation: ProductVariation, quantity?: number) => void;
  updateCartQuantity: (productId: string, variationId: string, quantity: number) => void;
  removeFromCart: (productId: string, variationId: string) => void;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  seedFirestoreCatalog: (force?: boolean) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, authReady } = useAuth();

  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [dbCategories, setDbCategories] = useState<Category[]>([]);
  const [dbSettings, setDbSettings] = useState<StoreSettings | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [isSeededInDb, setIsSeededInDb] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [giftOptions, setGiftOptionsState] = useState<GiftPersonalization>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_GIFT_KEY);
      return raw ? { ...DEFAULT_GIFT_OPTIONS, ...(JSON.parse(raw) as GiftPersonalization) } : DEFAULT_GIFT_OPTIONS;
    } catch {
      return DEFAULT_GIFT_OPTIONS;
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_COUPON_KEY);
      return raw ? (JSON.parse(raw) as Coupon) : null;
    } catch {
      return null;
    }
  });
  const [couponError, setCouponError] = useState<string | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const seededRef = useRef(false);

  // Subscribe to Products
  useEffect(() => {
    if (!authReady) return;
    const productsQuery = isAdmin
      ? query(collection(db, 'products'))
      : query(collection(db, 'products'), where('isPublished', '==', true));

    const unsub = onSnapshot(
      productsQuery,
      (snap) => {
        const items = snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id }));
        setDbProducts(items);
        setIsSeededInDb(items.length > 0);
        setCatalogLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );

    return () => unsub();
  }, [authReady, isAdmin]);

  // Subscribe to Categories
  useEffect(() => {
    if (!authReady) return;
    const catQuery = isAdmin
      ? query(collection(db, 'categories'))
      : query(collection(db, 'categories'), where('isActive', '==', true));

    const unsub = onSnapshot(
      catQuery,
      (snap) => {
        const items = snap.docs
          .map((d) => ({ ...(d.data() as Category), id: d.id }))
          .sort((a, b) => a.displayOrder - b.displayOrder);
        setDbCategories(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'categories');
      }
    );
    return () => unsub();
  }, [authReady, isAdmin]);

  // Subscribe to Storefront Settings
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'settings', 'storefront'),
      (snap) => {
        if (snap.exists()) {
          setDbSettings(snap.data() as StoreSettings);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/storefront');
      }
    );
    return () => unsub();
  }, []);

  const seedFirestoreCatalog = useCallback(async (force = false) => {
    if (!isAdmin) return;
    try {
      if (!force) {
        const existingSettings = await getDoc(doc(db, 'settings', 'storefront'));
        const existingProducts = await getDocs(collection(db, 'products'));
        const isAlreadyHadiyara =
          existingSettings.exists() &&
          (existingSettings.data() as StoreSettings).brandName === 'Hadiyara' &&
          !existingProducts.empty;
        if (isAlreadyHadiyara) {
          return;
        }
      }

      const batch = writeBatch(db);
      for (const cat of SEED_CATEGORIES) {
        batch.set(doc(db, 'categories', cat.id), {
          ...cat,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const prod of SEED_PRODUCTS) {
        batch.set(doc(db, 'products', prod.id), {
          ...prod,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const coupon of SEED_COUPONS) {
        batch.set(doc(db, 'coupons', coupon.id), {
          ...coupon,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'settings', 'storefront'), {
        ...SEED_SETTINGS,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seedCatalog');
    }
  }, [isAdmin]);

  // Automatically seed or upgrade legacy catalog to Hadiyara on Admin visit
  useEffect(() => {
    if (isAdmin && !catalogLoading && !seededRef.current) {
      const needsUpgrade =
        !isSeededInDb || (dbSettings && dbSettings.brandName !== 'Hadiyara');
      if (needsUpgrade) {
        seededRef.current = true;
        void seedFirestoreCatalog(false);
      }
    }
  }, [isAdmin, catalogLoading, isSeededInDb, dbSettings, seedFirestoreCatalog]);

  // Sync cart + gift options with Firestore /carts/{uid} when signed in
  useEffect(() => {
    if (!user || !user.emailVerified) return;
    const cartRef = doc(db, 'carts', user.uid);
    getDoc(cartRef)
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data() as {
            items?: CartItem[];
            isGiftWrapped?: boolean;
            ribbonColor?: string;
            giftMessage?: string;
          };
          if (Array.isArray(data.items) && data.items.length > 0 && cart.length === 0) {
            setCart(data.items);
          }
          if (typeof data.isGiftWrapped === 'boolean' || data.ribbonColor || data.giftMessage) {
            setGiftOptionsState((prev) => ({
              isGiftWrapped: data.isGiftWrapped ?? prev.isGiftWrapped,
              ribbonColor: data.ribbonColor || prev.ribbonColor,
              giftMessage: data.giftMessage || prev.giftMessage,
            }));
          }
        }
      })
      .catch(() => {
        // ignore initial read failure
      });
  }, [user]);

  const persistCart = useCallback(
    async (nextCart: CartItem[], couponCode: string | null, nextGift: GiftPersonalization) => {
      try {
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(nextCart));
        localStorage.setItem(LOCAL_GIFT_KEY, JSON.stringify(nextGift));
      } catch {
        // ignore quota
      }
      if (user && user.emailVerified) {
        try {
          await setDoc(doc(db, 'carts', user.uid), {
            userId: user.uid,
            items: nextCart.slice(0, 50),
            couponCode: couponCode || null,
            isGiftWrapped: nextGift.isGiftWrapped,
            ribbonColor: nextGift.ribbonColor.slice(0, 60),
            giftMessage: nextGift.giftMessage.slice(0, 400),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          console.warn('Could not sync cart to Firestore:', error);
        }
      }
    },
    [user]
  );

  const setGiftOptions = useCallback(
    (partial: Partial<GiftPersonalization>) => {
      setGiftOptionsState((prev) => {
        const next: GiftPersonalization = {
          isGiftWrapped: partial.isGiftWrapped ?? prev.isGiftWrapped,
          ribbonColor: (partial.ribbonColor ?? prev.ribbonColor).slice(0, 60),
          giftMessage: (partial.giftMessage ?? prev.giftMessage).slice(0, 400),
        };
        void persistCart(cart, appliedCoupon?.code || null, next);
        return next;
      });
    },
    [appliedCoupon, cart, persistCart]
  );

  // If DB still holds old brand before admin upgrades, fall back seamlessly to Hadiyara seed for storefront
  const isLegacyDb = Boolean(dbSettings && dbSettings.brandName !== 'Hadiyara');

  const products: Product[] = useMemo(() => {
    if (dbProducts.length > 0 && !isLegacyDb) return dbProducts;
    return SEED_PRODUCTS;
  }, [dbProducts, isLegacyDb]);

  const publishedProducts: Product[] = useMemo(
    () => products.filter((p) => p.isPublished),
    [products]
  );

  const categories: Category[] = useMemo(() => {
    if (dbCategories.length > 0 && !isLegacyDb) return dbCategories;
    return SEED_CATEGORIES;
  }, [dbCategories, isLegacyDb]);

  const settings: StoreSettings = useMemo(() => {
    if (dbSettings && dbSettings.brandName === 'Hadiyara') return dbSettings;
    return SEED_SETTINGS;
  }, [dbSettings]);

  // Inject optional custom Atlante Display / Typekit stylesheet URL if configured in Settings
  useEffect(() => {
    const url = settings.customFontUrl?.trim() || '';
    const existingLink = document.getElementById('hadiyara-custom-font') as HTMLLinkElement | null;
    if (url && isValidSafeUrl(url) && url.startsWith('https://')) {
      if (existingLink) {
        if (existingLink.href !== url) existingLink.href = url;
      } else {
        const link = document.createElement('link');
        link.id = 'hadiyara-custom-font';
        link.rel = 'stylesheet';
        link.href = url;
        document.head.appendChild(link);
      }
    } else if (existingLink) {
      existingLink.remove();
    }
  }, [settings.customFontUrl]);

  const addToCart = useCallback(
    (product: Product, variation: ProductVariation, quantity = 1) => {
      const pricing = getVariationEffectivePrice(product, variation);
      const imageUrl = variation.images?.[0] || product.variations?.[0]?.images?.[0] || '';
      const qtyToAdd = Math.max(1, Math.min(quantity, variation.stock || 1));

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variationId === variation.variationId
        );
        let next: CartItem[];
        if (idx >= 0) {
          next = prev.map((item, i) =>
            i === idx
              ? {
                  ...item,
                  quantity: Math.min(item.quantity + qtyToAdd, variation.stock || item.quantity + qtyToAdd),
                  price: pricing.active,
                  imageUrl,
                }
              : item
          );
        } else {
          next = [
            ...prev,
            {
              productId: product.id,
              productName: product.name,
              slug: product.slug,
              variationId: variation.variationId,
              colorName: variation.colorName,
              colorCode: variation.colorCode,
              imageUrl,
              price: pricing.active,
              quantity: qtyToAdd,
            },
          ];
        }
        void persistCart(next, appliedCoupon?.code || null, giftOptions);
        return next;
      });
      setIsCartOpen(true);
    },
    [appliedCoupon, giftOptions, persistCart]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variationId: string, quantity: number) => {
      setCart((prev) => {
        const next =
          quantity <= 0
            ? prev.filter(
                (item) => !(item.productId === productId && item.variationId === variationId)
              )
            : prev.map((item) =>
                item.productId === productId && item.variationId === variationId
                  ? { ...item, quantity }
                  : item
              );
        void persistCart(next, appliedCoupon?.code || null, giftOptions);
        return next;
      });
    },
    [appliedCoupon, giftOptions, persistCart]
  );

  const removeFromCart = useCallback(
    (productId: string, variationId: string) => {
      setCart((prev) => {
        const next = prev.filter(
          (item) => !(item.productId === productId && item.variationId === variationId)
        );
        void persistCart(next, appliedCoupon?.code || null, giftOptions);
        return next;
      });
    },
    [appliedCoupon, giftOptions, persistCart]
  );

  const clearCart = useCallback(async () => {
    setCart([]);
    setAppliedCoupon(null);
    setCouponError(null);
    setGiftOptionsState(DEFAULT_GIFT_OPTIONS);
    try {
      localStorage.removeItem(LOCAL_CART_KEY);
      localStorage.removeItem(LOCAL_COUPON_KEY);
      localStorage.removeItem(LOCAL_GIFT_KEY);
    } catch {
      // ignore
    }
    if (user && user.emailVerified) {
      try {
        await setDoc(doc(db, 'carts', user.uid), {
          userId: user.uid,
          items: [],
          couponCode: null,
          isGiftWrapped: true,
          ribbonColor: RIBBON_SHADES[0].name,
          giftMessage: '',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.warn('Could not clear remote cart:', error);
      }
    }
  }, [user]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    if (subtotal < appliedCoupon.minOrderAmount) return 0;
    let discount =
      appliedCoupon.discountType === 'percentage'
        ? Math.round((subtotal * appliedCoupon.discountValue) / 100)
        : appliedCoupon.discountValue;
    if (appliedCoupon.maxDiscount && appliedCoupon.maxDiscount > 0) {
      discount = Math.min(discount, appliedCoupon.maxDiscount);
    }
    return Math.min(discount, subtotal);
  }, [appliedCoupon, subtotal]);

  const shippingFee = useMemo(() => {
    if (cart.length === 0) return 0;
    const afterDiscount = subtotal - discountAmount;
    return afterDiscount >= settings.freeShippingThreshold ? 0 : settings.standardShippingFee;
  }, [cart.length, subtotal, discountAmount, settings]);

  const totalAmount = useMemo(
    () => Math.max(0, subtotal - discountAmount + shippingFee),
    [subtotal, discountAmount, shippingFee]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const applyCoupon = useCallback(
    async (rawCode: string): Promise<boolean> => {
      const code = rawCode.trim().toUpperCase();
      setCouponError(null);
      if (!code) {
        setCouponError('Please enter a promotional code.');
        return false;
      }

      try {
        let coupon: Coupon | null = null;
        try {
          const snap = await getDoc(doc(db, 'coupons', code));
          if (snap.exists()) {
            coupon = { ...(snap.data() as Coupon), id: snap.id };
          }
        } catch {
          coupon = SEED_COUPONS.find((c) => c.code === code) || null;
        }

        if (!coupon) {
          coupon = SEED_COUPONS.find((c) => c.code === code) || null;
        }

        if (!coupon || !coupon.isActive) {
          setCouponError('This promotional code is invalid or expired.');
          return false;
        }

        if (subtotal < coupon.minOrderAmount) {
          setCouponError(
            `Minimum bag subtotal of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required for ${coupon.code}.`
          );
          return false;
        }

        setAppliedCoupon(coupon);
        try {
          localStorage.setItem(LOCAL_COUPON_KEY, JSON.stringify(coupon));
        } catch {
          // ignore
        }
        return true;
      } catch {
        setCouponError('Unable to verify coupon right now.');
        return false;
      }
    },
    [subtotal]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponError(null);
    try {
      localStorage.removeItem(LOCAL_COUPON_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <StoreContext.Provider
      value={{
        products,
        publishedProducts,
        categories,
        settings,
        catalogLoading,
        isSeededInDb,
        cart,
        giftOptions,
        setGiftOptions,
        appliedCoupon,
        couponError,
        subtotal,
        discountAmount,
        shippingFee,
        totalAmount,
        cartCount,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        quickViewProduct,
        setQuickViewProduct,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        seedFirestoreCatalog,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
