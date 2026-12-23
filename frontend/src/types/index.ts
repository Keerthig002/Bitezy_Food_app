export type Role = 'CUSTOMER' | 'ADMIN' | 'DELIVERY';
export interface User { id: number; name: string; email: string; phone?: string; role: Role }
export interface Restaurant {
  id: number; name: string; description?: string; imageUrl?: string; bannerUrl?: string; cuisines: string;
  ratingAvg: number; ratingCount: number; deliveryFee: number; deliveryTimeMin: number; vegOnly: boolean; available: boolean;
  addressLine?: string; city?: string; lat?: number; lng?: number; offer?: string;
}
export interface Food {
  id: number; restaurantId: number; restaurantName: string; categoryId: number; categoryName: string; name: string;
  description?: string; price: number; veg: boolean; available: boolean; imageUrl?: string; customizations?: string;
}
export interface Category { id: number; name: string; imageUrl?: string }
export interface Address { id: number; label?: string; line1: string; line2?: string; city: string; pincode: string; lat?: number; lng?: number; defaultAddress: boolean }
export interface Coupon {
  id: number; code: string; description?: string; type: 'PERCENT' | 'FIXED'; discountValue: number; minOrder: number; maxDiscount?: number;
  expiresAt?: string; active: boolean; usageLimit?: number; perUserLimit?: number; usedCount: number;
}
export interface Pricing { subtotal: number; deliveryFee: number; tax: number; discount: number; total: number; couponCode?: string; couponMessage?: string }
export interface CartItem { id: number; foodId: number; name: string; imageUrl?: string; veg: boolean; unitPrice: number; quantity: number; selection: string; lineTotal: number }
export interface Cart { restaurantId?: number; restaurantName?: string; items: CartItem[]; pricing: Pricing; count: number }
export interface OrderItem { name: string; quantity: number; price: number; selection: string }
export interface Delivery { status: string; partnerId: number; partnerName: string; partnerPhone?: string; lat?: number; lng?: number; lastUpdate?: string; simulated?: boolean }
export interface Order {
  id: number; orderNo: string; restaurantId: number; restaurantName: string; restaurantImage?: string; restaurantLat?: number; restaurantLng?: number;
  restaurantAddress?: string; items: OrderItem[]; address: string; destLat?: number; destLng?: number; customerName: string; customerPhone?: string;
  subtotal: number; deliveryFee: number; tax: number; discount: number; total: number; couponCode?: string; status: string; paymentStatus: string;
  paymentMethod: string; createdAt: string; delivery?: Delivery; reviewed: boolean;
}
export interface CustomizationGroup { name: string; required?: boolean; options: { label: string; price: number }[] }
