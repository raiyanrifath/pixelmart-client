import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ProductDTO } from '../../shared/types';

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  thumbnailUrl: string;
  categoryName: string;
  fileType: string;
  price: number;
  sellerName: string;
}

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (product: ProductDTO) => boolean;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  subtotal: number;
  count: number;
}

const STORAGE_KEY = 'pixelmart_cart_v1';

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore corrupted local cart
    }
    return [];
  });

  const [isDrawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items]);

  const addToCart = useCallback((product: ProductDTO) => {
    let added = false;
    setItems((prev) => {
      if (prev.some((i) => i.productId === product.id)) {
        return prev;
      }
      added = true;
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          title: product.title,
          thumbnailUrl: product.thumbnailUrl,
          categoryName: product.categoryName,
          fileType: product.fileType,
          price: product.effectivePrice,
          sellerName: product.seller?.storeName || product.seller?.name || 'Creator',
        },
      ];
    });
    return added;
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const isInCart = useCallback(
    (productId: string) => items.some((item) => item.productId === productId),
    [items]
  );

  const subtotal = Number(items.reduce((sum, item) => sum + item.price, 0).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        items,
        isDrawerOpen,
        setDrawerOpen,
        addToCart,
        removeFromCart,
        clearCart,
        isInCart,
        subtotal,
        count: items.length,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
