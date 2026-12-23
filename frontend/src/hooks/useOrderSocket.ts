import { useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import { TOKEN_KEY, WS_URL } from '../services/api';

/** Subscribes to live location + status updates for one order (JWT sent in the STOMP CONNECT header). */
export function useOrderSocket(orderId: number | undefined, onLocation: (d: any) => void, onStatus: (d: any) => void, enabled = true) {
  const locRef = useRef(onLocation);
  const statusRef = useRef(onStatus);
  locRef.current = onLocation;
  statusRef.current = onStatus;

  useEffect(() => {
    if (!orderId || !enabled) return;
    const client = new Client({
      brokerURL: WS_URL,
      connectHeaders: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}` },
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/topic/orders/${orderId}/location`, (m) => locRef.current(JSON.parse(m.body)));
        client.subscribe(`/topic/orders/${orderId}/status`, (m) => statusRef.current(JSON.parse(m.body)));
      },
    });
    client.activate();
    return () => { client.deactivate(); };
  }, [orderId, enabled]);
}
