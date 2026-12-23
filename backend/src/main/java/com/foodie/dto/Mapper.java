package com.foodie.dto;

import com.foodie.dto.Dtos.*;
import com.foodie.entity.*;

public final class Mapper {
  private Mapper() {}

  public static UserDto user(User u) {
    return new UserDto(u.getId(), u.getName(), u.getEmail(), u.getPhone(), u.getRole().name());
  }

  public static RestaurantDto restaurant(Restaurant r) {
    return new RestaurantDto(r.getId(), r.getName(), r.getDescription(), r.getImageUrl(), r.getBannerUrl(), r.getCuisines(),
        r.getRatingAvg(), r.getRatingCount(), r.getDeliveryFee(), r.getDeliveryTimeMin(), r.isVegOnly(), r.isAvailable(),
        r.getAddressLine(), r.getCity(), r.getLat(), r.getLng(), r.getOffer());
  }

  public static FoodDto food(FoodItem f) {
    return new FoodDto(f.getId(), f.getRestaurant().getId(), f.getRestaurant().getName(), f.getCategory().getId(),
        f.getCategory().getName(), f.getName(), f.getDescription(), f.getPrice(), f.isVeg(), f.isAvailable(), f.getImageUrl(),
        f.getCustomizations());
  }

  public static CategoryDto category(Category c) { return new CategoryDto(c.getId(), c.getName(), c.getImageUrl()); }

  public static AddressDto address(Address a) {
    return new AddressDto(a.getId(), a.getLabel(), a.getLine1(), a.getLine2(), a.getCity(), a.getPincode(), a.getLat(), a.getLng(), a.isDefaultAddress());
  }

  public static CouponDto coupon(Coupon c) {
    return new CouponDto(c.getId(), c.getCode(), c.getDescription(), c.getType().name(), c.getDiscountValue(), c.getMinOrder(),
        c.getMaxDiscount(), c.getExpiresAt(), c.isActive(), c.getUsageLimit(), c.getPerUserLimit(), c.getUsedCount());
  }

  public static OrderDto order(CustomerOrder o, DeliveryAssignment d) {
    Restaurant r = o.getRestaurant();
    DeliveryDto dd = d == null ? null : new DeliveryDto(d.getStatus().name(), d.getDeliveryUser().getId(), d.getDeliveryUser().getName(),
        d.getDeliveryUser().getPhone(), d.getLastLat(), d.getLastLng(), d.getLastLocationAt(), d.getLastSimulated());
    return new OrderDto(o.getId(), o.getOrderNo(), r.getId(), r.getName(), r.getImageUrl(), r.getLat(), r.getLng(), r.getAddressLine(),
        o.getItems().stream().map(i -> new OrderItemDto(i.getName(), i.getQuantity(), i.getPrice(), i.getSelection())).toList(),
        o.getAddressSnapshot(), o.getDestLat(), o.getDestLng(), o.getUser().getName(), o.getCustomerPhone(), o.getSubtotal(),
        o.getDeliveryFee(), o.getTax(), o.getDiscount(), o.getTotal(), o.getCouponCode(), o.getStatus().name(),
        o.getPaymentStatus().name(), o.getPaymentMethod().name(), o.getCreatedAt(), dd, o.isReviewed());
  }
}
