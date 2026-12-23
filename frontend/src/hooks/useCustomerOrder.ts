import { useCallback, useEffect, useRef, useState } from 'react';
import { orderApi } from '../services/api';
import { errMsg } from '../utils';
import type { Order } from '../types';
import { useOrderSocket } from './useOrderSocket';

export function useCustomerOrder(id: string | undefined, onLocation: (d: any) => void = () => {}) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const request = useRef(0);
  const load = useCallback(async () => {
    const current = ++request.current;
    try {
      const r = await orderApi.get(id);
      if (current === request.current) { setOrder(r.data); setError(''); }
    } catch (e) { if (current === request.current) setError(errMsg(e)); }
  }, [id]);
  useEffect(() => {
    setOrder(null);
    load();
    return () => { request.current++; };
  }, [load]);
  const active = !!order && !['DELIVERED', 'CANCELLED'].includes(order.status);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, [active, load]);
  useOrderSocket(order?.id, onLocation, load, active);
  return { order, setOrder, error, load };
}
