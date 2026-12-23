package com.foodie.entity;

public final class Enums {
  private Enums() {}
  public enum Role { CUSTOMER, ADMIN, DELIVERY }
  public enum OrderStatus { PENDING_PAYMENT, PLACED, CONFIRMED, PREPARING, READY_FOR_PICKUP, OUT_FOR_DELIVERY, DELIVERED, CANCELLED }
  public enum PaymentStatus { PENDING, PAID, FAILED, COD, REFUND_PENDING }
  public enum PaymentMethod { ONLINE, COD }
  public enum PaymentRecordStatus { CREATED, PAID, FAILED }
  public enum DeliveryStatus { ASSIGNED, ACCEPTED, PICKED_UP, DELIVERED }
  public enum CouponType { PERCENT, FIXED }
}
