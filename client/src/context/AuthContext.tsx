import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from '../services/api';
import { SellerProfile, User } from '../types';

interface AuthContextValue {
  user: User | null;
  sellerProfile: SellerProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: Record<string, any>) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isWishlisted: (productId: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setSellerProfile(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest<{ user: User; sellerProfile: SellerProfile | null }>('/auth/me');
      setUser(data.user);
      setSellerProfile(data.sellerProfile);
    } catch {
      setToken(null);
      setUser(null);
      setSellerProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<User> => {
    const data = await apiRequest<{ token: string; user: User; sellerProfile: SellerProfile | null }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
    setToken(data.token);
    setUser(data.user);
    setSellerProfile(data.sellerProfile);
    return data.user;
  };

  const register = async (payload: Record<string, any>): Promise<User> => {
    const data = await apiRequest<{ token: string; user: User; sellerProfile: SellerProfile | null }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    setToken(data.token);
    setUser(data.user);
    setSellerProfile(data.sellerProfile);
    return data.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setSellerProfile(null);
  };

  const toggleWishlist = async (productId: string): Promise<boolean> => {
    const data = await apiRequest<{ wishlist: any[]; added: boolean }>(`/auth/wishlist/${productId}`, {
      method: 'POST',
    });
    setUser((prev) => (prev ? { ...prev, wishlist: data.wishlist } : prev));
    return data.added;
  };

  const isWishlisted = (productId: string): boolean => {
    if (!user?.wishlist) return false;
    return user.wishlist.some((item: any) => (typeof item === 'string' ? item === productId : item._id === productId));
  };

  return (
    <AuthContext.Provider
      value={{ user, sellerProfile, loading, login, register, logout, refreshUser, toggleWishlist, isWishlisted }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

