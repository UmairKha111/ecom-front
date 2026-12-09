import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { addToCart, getCart, updateCartQuantity } from '../api/cart.api';
import { listProducts } from '../api/product.api';
import type { BackendCartData, CartItem } from '../types/cart';
import type { Product } from '../types/product';
import { useAuth } from './AuthContext';

const GUEST_CART_KEY = 'mahek_guest_cart_v1';

function readGuestCart(): BackendCartData {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as BackendCartData;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeGuestCart(data: BackendCartData): void {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function clearGuestCart(): void {
  try {
    localStorage.removeItem(GUEST_CART_KEY);
  } catch {
    // Ignore storage errors
  }
}

function flattenCartData(cartData: BackendCartData): CartItem[] {
  const result: CartItem[] = [];
  for (const [itemId, sizesMap] of Object.entries(cartData || {})) {
    if (!sizesMap || typeof sizesMap !== 'object') continue;
    for (const [size, qty] of Object.entries(sizesMap)) {
      if (typeof qty === 'number' && qty > 0) {
        result.push({ itemId, size, quantity: qty });
      }
    }
  }
  return result;
}

export interface HydratedCartLine {
  itemId: string;
  size: string;
  quantity: number;
  product?: Product;
  lineTotal: number;
}

interface CartContextValue {
  cartData: BackendCartData;
  items: CartItem[];
  hydratedItems: HydratedCartLine[];
  productsById: Record<string, Product>;
  totalCount: number;
  subtotal: number;
  isLoading: boolean;
  isSyncing: boolean;
  isGuestMode: boolean;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
  addItem: (itemId: string, size?: string, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, size: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string, size: string) => Promise<void>;
  clearAfterOrder: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const [cartData, setCartData] = useState<BackendCartData>(() => readGuestCart());
  const [productsById, setProductsById] = useState<Record<string, Product>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const mergedForUserRef = useRef<string | null>(null);

 
const refreshCatalog = useCallback(async () => {
  try {
    const response = await listProducts();

    // Support both direct arrays and wrapped API responses.
    const list = Array.isArray(response)
      ? response
      : response.products ?? response.data ?? [];

    const map: Record<string, Product> = {};

    for (const product of list) {
      if (product?._id) {
        map[String(product._id)] = {
          ...product,
          price: Number(product.price) || 0,
        };
      }
    }

    console.log('Cart catalog:', map);
    setProductsById(map);
  } catch (error) {
    console.error('Unable to load cart product catalog:', error);
  }
}, []);


  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const syncGuestAndFetchServerCart = useCallback(async () => {
    if (!isAuthenticated || !user?._id) {
      setCartData(readGuestCart());
      return;
    }

    setIsLoading(true);
    try {
      const serverCart = await getCart();
      const guestCart = readGuestCart();
      const guestItems = flattenCartData(guestCart);

      if (guestItems.length > 0 && mergedForUserRef.current !== user._id) {
        mergedForUserRef.current = user._id;
        clearGuestCart();

        for (const item of guestItems) {
          const existingQty = serverCart?.[item.itemId]?.[item.size] ?? 0;
          if (existingQty === 0) {
            await addToCart(item.itemId, item.size);
            if (item.quantity > 1) {
              await updateCartQuantity(item.itemId, item.size, item.quantity);
            }
          } else {
            await updateCartQuantity(item.itemId, item.size, existingQty + item.quantity);
          }
        }
        const mergedServerCart = await getCart();
        setCartData(mergedServerCart);
      } else {
        setCartData(serverCart);
      }
    } catch {
      // Fallback gracefully if cart endpoint is temporarily unreachable
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user?._id]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      mergedForUserRef.current = null;
      setCartData(readGuestCart());
      return;
    }
    void syncGuestAndFetchServerCart();
  }, [authLoading, isAuthenticated, syncGuestAndFetchServerCart]);

  const addItem = useCallback(
    async (itemId: string, size = 'Default', quantity = 1) => {
      const normalizedSize = size.trim() || 'Default';
      const safeQty = Math.max(1, quantity);

      if (!isAuthenticated) {
        const current = readGuestCart();
        const prevQty = current[itemId]?.[normalizedSize] ?? 0;
        const next: BackendCartData = {
          ...current,
          [itemId]: {
            ...(current[itemId] || {}),
            [normalizedSize]: prevQty + safeQty,
          },
        };
        writeGuestCart(next);
        setCartData(next);
        return;
      }

      setIsSyncing(true);
      try {
        const existingQty = cartData[itemId]?.[normalizedSize] ?? 0;
        if (existingQty === 0 && safeQty === 1) {
          await addToCart(itemId, normalizedSize);
        } else if (existingQty === 0 && safeQty > 1) {
          await addToCart(itemId, normalizedSize);
          await updateCartQuantity(itemId, normalizedSize, safeQty);
        } else {
          await updateCartQuantity(itemId, normalizedSize, existingQty + safeQty);
        }
        const latest = await getCart();
        setCartData(latest);
      } finally {
        setIsSyncing(false);
      }
    },
    [cartData, isAuthenticated]
  );

  const updateQuantity = useCallback(
    async (itemId: string, size: string, quantity: number) => {
      const normalizedSize = size.trim() || 'Default';
      const safeQty = Math.max(0, quantity);

      if (!isAuthenticated) {
        const current = readGuestCart();
        const itemSizes = { ...(current[itemId] || {}) };
        if (safeQty <= 0) {
          delete itemSizes[normalizedSize];
        } else {
          itemSizes[normalizedSize] = safeQty;
        }
        const next = { ...current };
        if (Object.keys(itemSizes).length === 0) {
          delete next[itemId];
        } else {
          next[itemId] = itemSizes;
        }
        writeGuestCart(next);
        setCartData(next);
        return;
      }

      setIsSyncing(true);
      try {
        await updateCartQuantity(itemId, normalizedSize, safeQty);
        const latest = await getCart();
        setCartData(latest);
      } finally {
        setIsSyncing(false);
      }
    },
    [isAuthenticated]
  );

  const removeItem = useCallback(
    async (itemId: string, size: string) => {
      await updateQuantity(itemId, size, 0);
    },
    [updateQuantity]
  );

  const clearAfterOrder = useCallback(() => {
    clearGuestCart();
    setCartData({});
  }, []);

  const items = useMemo(() => flattenCartData(cartData), [cartData]);

  const hydratedItems = useMemo<HydratedCartLine[]>(() => {
    return items.map((item) => {
      const product = productsById[item.itemId];
      const unitPrice = product?.price ?? 0;
      return {
        ...item,
        product,
        lineTotal: unitPrice * item.quantity,
      };
    });
  }, [items, productsById]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => hydratedItems.reduce((sum, line) => sum + line.lineTotal, 0),
    [hydratedItems]
  );

  return (
    <CartContext.Provider
      value={{
        cartData,
        items,
        hydratedItems,
        productsById,
        totalCount,
        subtotal,
        isLoading,
        isSyncing,
        isGuestMode: !isAuthenticated,
        isDrawerOpen,
        setIsDrawerOpen,
        refreshCart: syncGuestAndFetchServerCart,
        refreshCatalog,
        addItem,
        updateQuantity,
        removeItem,
        clearAfterOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
