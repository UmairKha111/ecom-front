import React, { createContext, useCallback, useContext, useState } from 'react';

const WISHLIST_STORAGE_KEY = 'mahek_local_wishlist_v1';

function readWishlistIds(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

interface WishlistContextValue {
  savedIds: string[];
  isSaved: (productId: string) => boolean;
  toggleSaved: (productId: string) => boolean;
  clearSaved: () => void;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>(() => readWishlistIds());

  const persist = (next: string[]) => {
    setSavedIds(next);
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const isSaved = useCallback(
    (productId: string) => savedIds.includes(productId),
    [savedIds]
  );

  const toggleSaved = useCallback(
    (productId: string) => {
      const exists = savedIds.includes(productId);
      const next = exists
        ? savedIds.filter((id) => id !== productId)
        : [productId, ...savedIds];
      persist(next);
      return !exists;
    },
    [savedIds]
  );

  const clearSaved = useCallback(() => {
    persist([]);
  }, []);

  return (
    <WishlistContext.Provider value={{ savedIds, isSaved, toggleSaved, clearSaved }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
}
