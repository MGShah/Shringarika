import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { CartItem } from '../types';
import { useAuth } from './AuthContext';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  loading: boolean;
  refreshCart: () => Promise<void>;
  addToCart: (payload: {
    itemType?: 'product' | 'custom_design';
    productId?: string;
    customDesignId?: string;
    sizeLabel?: string;
    quantity?: number;
  }) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest<{ cart: { items: CartItem[] } }>('/cart');
      setItems(data.cart?.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (payload: {
    itemType?: 'product' | 'custom_design';
    productId?: string;
    customDesignId?: string;
    sizeLabel?: string;
    quantity?: number;
  }) => {
    const data = await apiRequest<{ cart: { items: CartItem[] } }>('/cart/items', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setItems(data.cart?.items || []);
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    const data = await apiRequest<{ cart: { items: CartItem[] } }>(`/cart/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
    setItems(data.cart?.items || []);
  };

  const removeItem = async (itemId: string) => {
    const data = await apiRequest<{ cart: { items: CartItem[] } }>(`/cart/items/${itemId}`, {
      method: 'DELETE',
    });
    setItems(data.cart?.items || []);
  };

  const clearCart = async () => {
    await apiRequest('/cart', { method: 'DELETE' });
    setItems([]);
  };

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, itemCount, subtotal, loading, refreshCart, addToCart, updateQuantity, removeItem, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartContext');
  return ctx;
}

