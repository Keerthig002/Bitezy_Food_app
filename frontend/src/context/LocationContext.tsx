import { createContext, ReactNode, useContext, useState } from 'react';

interface Ctx { city: string; setCity: (c: string) => void }
const C = createContext<Ctx>({ city: '', setCity: () => {} });
export const useCity = () => useContext(C);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [city, setCityState] = useState(() => localStorage.getItem('bz_city') ?? 'Bengaluru');
  const setCity = (c: string) => { localStorage.setItem('bz_city', c); setCityState(c); };
  return <C.Provider value={{ city, setCity }}>{children}</C.Provider>;
}
