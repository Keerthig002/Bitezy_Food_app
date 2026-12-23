import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cartApi } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { errMsg } from '../utils';
import type { Cart, Food } from '../types';

interface Ctx {
  cart: Cart | null;
  count: number;
  refresh: () => Promise<void>;
  add: (food: Food, selections?: Record<string, string>) => Promise<void>;
  setQty: (itemId: number, qty: number) => Promise<void>;
  clear: () => Promise<void>;
  setCart: (c: Cart | null) => void;
}
const CartCtx = createContext<Ctx>(null as any);
export const useCart = () => useContext(CartCtx);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLocation();
  const [cart, setCart] = useState<Cart | null>(null);

  const refresh = useCallback(async () => {
    if (!user || user.role !== 'CUSTOMER') { setCart(null); return; }
    try { setCart((await cartApi.get()).data); } catch { /* ignore */ }
  }, [user]);
  useEffect(() => { refresh(); }, [refresh]);

  const add = async (food: Food, selections?: Record<string, string>) => {
    if (!user) {
      toast('Please log in to add items to your cart', 'info');
      nav('/login', { state: { from: loc.pathname + loc.search, pendingAdd: { foodItemId: food.id, quantity: 1, selections } } });
      return;
    }
    if (user.role !== 'CUSTOMER') { toast('Log in with a customer account to order food', 'error'); return; }
    try {
      setCart((await cartApi.add({ foodItemId: food.id, quantity: 1, selections })).data);
      toast(`${food.name} added to cart`);
    } catch (e: any) {
      if (e.response?.data?.code === 'CART_CONFLICT') {
        if (window.confirm(e.response.data.message)) {
          try { setCart((await cartApi.add({ foodItemId: food.id, quantity: 1, selections, replace: true })).data); toast(`${food.name} added to cart`); }
          catch (e2) { toast(errMsg(e2), 'error'); }
        }
      } else toast(errMsg(e), 'error');
    }
  };

  const setQty = async (id: number, qty: number) => {
    try { setCart((await cartApi.setQty(id, qty)).data); } catch (e) { toast(errMsg(e), 'error'); }
  };
  const clear = async () => {
    try { setCart((await cartApi.clear()).data); } catch (e) { toast(errMsg(e), 'error'); }
  };

  return <CartCtx.Provider value={{ cart, count: cart?.count ?? 0, refresh, add, setQty, clear, setCart }}>{children}</CartCtx.Provider>;
}
