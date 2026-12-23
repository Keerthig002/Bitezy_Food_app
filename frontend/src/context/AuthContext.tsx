import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, TOKEN_KEY, USER_KEY } from '../services/api';
import type { User } from '../types';

type Kind = 'customer' | 'admin' | 'delivery';
interface Ctx {
  user: User | null;
  loading: boolean;
  login: (kind: Kind, email: string, password: string) => Promise<User>;
  register: (d: { name: string; email: string; phone?: string; password: string }) => Promise<User>;
  logout: () => void;
  setUser: (u: User) => void;
}
const AuthCtx = createContext<Ctx>(null as any);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
  });
  const [loading, setLoading] = useState(!!localStorage.getItem(TOKEN_KEY));

  const setUser = useCallback((u: User) => { localStorage.setItem(USER_KEY, JSON.stringify(u)); setUserState(u); }, []);
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); setUserState(null);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    authApi.me().then((r) => setUser(r.data)).catch(logout).finally(() => setLoading(false));
  }, [logout, setUser]);

  const finish = (data: { token: string; user: User }) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    return data.user;
  };
  const login = async (kind: Kind, email: string, password: string) => finish((await authApi.login(kind, email, password)).data);
  const register = async (d: any) => finish((await authApi.register(d)).data);

  return <AuthCtx.Provider value={{ user, loading, login, register, logout, setUser }}>{children}</AuthCtx.Provider>;
}
