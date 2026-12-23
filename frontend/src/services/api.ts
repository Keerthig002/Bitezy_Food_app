import axios from 'axios';

export const API_ORIGIN: string = ((import.meta.env.VITE_API_URL as string | undefined) ?? (import.meta.env.DEV ? 'http://localhost:8080' : '')).replace(/\/$/, '');
export const WS_URL = (API_ORIGIN || window.location.origin).replace(/^http/, 'ws') + '/ws';
export const TOKEN_KEY = 'bz_token';
export const USER_KEY = 'bz_user';

export const api = axios.create({ baseURL: API_ORIGIN + '/api' });

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem(TOKEN_KEY);
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url: string = err.config?.url || '';
    if (err.response?.status === 401 && !url.startsWith('/auth/')) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      const p = window.location.pathname;
      if (!p.includes('login')) window.location.href = p.startsWith('/admin') ? '/admin/login' : p.startsWith('/delivery') ? '/delivery/login' : '/login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (kind: 'customer' | 'admin' | 'delivery', email: string, password: string) =>
    api.post(kind === 'customer' ? '/auth/login' : `/auth/${kind}/login`, { email, password }),
  register: (d: any) => api.post('/auth/register', d),
  me: () => api.get('/auth/me'),
  updateMe: (d: any) => api.put('/auth/me', d),
  forgot: (email: string) => api.post('/auth/forgot-password', { email }),
  reset: (token: string, password: string) => api.post('/auth/reset-password', { token, password }),
};

export const catalogApi = {
  restaurants: (params: any) => api.get('/restaurants', { params }),
  restaurant: (id: any) => api.get(`/restaurants/${id}`),
  menu: (id: any) => api.get(`/restaurants/${id}/menu`),
  cuisines: () => api.get('/restaurants/cuisines'),
  foods: (params: any) => api.get('/foods', { params }),
  categories: () => api.get('/categories'),
  coupons: () => api.get('/coupons/available'),
};

export const cartApi = {
  get: () => api.get('/cart'),
  add: (d: any) => api.post('/cart/items', d),
  setQty: (id: number, quantity: number) => api.patch(`/cart/items/${id}`, { quantity }),
  remove: (id: number) => api.delete(`/cart/items/${id}`),
  clear: () => api.delete('/cart'),
  quote: (couponCode?: string) => api.post('/checkout/quote', { couponCode }),
};

export const addressApi = {
  list: () => api.get('/addresses'),
  create: (d: any) => api.post('/addresses', d),
  update: (id: number, d: any) => api.put(`/addresses/${id}`, d),
  remove: (id: number) => api.delete(`/addresses/${id}`),
  makeDefault: (id: number) => api.patch(`/addresses/${id}/default`),
};

export const orderApi = {
  place: (d: any) => api.post('/orders', d),
  list: () => api.get('/orders'),
  get: (id: any) => api.get(`/orders/${id}`),
  cancel: (id: any) => api.post(`/orders/${id}/cancel`),
  review: (id: any, d: any) => api.post(`/orders/${id}/review`, d),
};

export const paymentApi = {
  create: (orderId: number) => api.post('/payments/create', { orderId }),
  verify: (d: any) => api.post('/payments/verify', d),
  failed: (orderId: number, reason?: string) => api.post('/payments/failed', { orderId, reason }),
};

export const deliveryApi = {
  orders: () => api.get('/delivery/orders'),
  status: (id: number, status: string) => api.patch(`/delivery/orders/${id}/status`, { status }),
  location: (id: number, d: { lat: number; lng: number; simulated: boolean }) => api.post(`/delivery/orders/${id}/location`, d),
};

export const adminApi = {
  stats: () => api.get('/admin/dashboard/stats'),
  list: (path: string, params?: any) => api.get(`/admin/${path}`, { params }),
  create: (path: string, d: any) => api.post(`/admin/${path}`, d),
  update: (path: string, id: number, d: any) => api.put(`/admin/${path}/${id}`, d),
  remove: (path: string, id: number) => api.delete(`/admin/${path}/${id}`),
  setStatus: (id: number, status: string) => api.patch(`/admin/orders/${id}/status`, { status }),
  assign: (id: number, deliveryUserId: number) => api.post(`/admin/orders/${id}/assign`, { deliveryUserId }),
  upload: (file: File) => { const f = new FormData(); f.append('file', file); return api.post('/admin/uploads', f); },
};
