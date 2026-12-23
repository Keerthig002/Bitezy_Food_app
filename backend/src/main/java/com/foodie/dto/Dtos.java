package com.foodie.dto;

import com.foodie.entity.Enums.*;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class Dtos {
  private Dtos() {}

  // ---------- requests ----------
  public record RegisterReq(@NotBlank @Size(max = 100) String name, @NotBlank @Email String email,
                            @Size(max = 20) String phone, @NotBlank @Size(min = 6, max = 72) String password) {}
  public record LoginReq(@NotBlank String email, @NotBlank String password) {}
  public record ProfileReq(@NotBlank @Size(max = 100) String name, @Size(max = 20) String phone, @NotBlank @Email String email) {}
  public record ForgotReq(@NotBlank @Email String email) {}
  public record ResetReq(@NotBlank String token, @NotBlank @Size(min = 6, max = 72) String password) {}
  public record AddressReq(@Size(max = 50) String label, @NotBlank String line1, String line2, @NotBlank String city,
                           @NotBlank @Size(max = 12) String pincode, Double lat, Double lng, Boolean makeDefault) {}
  public record CartAddReq(@NotNull Long foodItemId, @Min(1) @Max(20) Integer quantity, Map<String, String> selections, Boolean replace) {}
  public record QtyReq(@Min(0) @Max(20) int quantity) {}
  public record CouponReq(String couponCode) {}
  public record OrderReq(@NotNull Long addressId, String couponCode, @NotNull PaymentMethod paymentMethod) {}
  public record PayCreateReq(@NotNull Long orderId) {}
  public record VerifyReq(@NotNull Long orderId, @NotBlank String razorpayOrderId, @NotBlank String razorpayPaymentId,
                          @NotBlank String razorpaySignature) {}
  public record FailedReq(@NotNull Long orderId, String reason) {}
  public record ReviewReq(@Min(1) @Max(5) int rating, @Size(max = 1000) String comment) {}
  public record StatusReq(@NotBlank String status) {}
  public record LocationReq(@NotNull Double lat, @NotNull Double lng, Boolean simulated) {}
  public record AssignReq(@NotNull Long deliveryUserId) {}
  public record PartnerReq(@NotBlank String name, @NotBlank @Email String email, String phone, @NotBlank @Size(min = 6) String password) {}
  public record RestaurantReq(@NotBlank String name, String description, String imageUrl, String bannerUrl, @NotBlank String cuisines,
                              Double deliveryFee, Integer deliveryTimeMin, Boolean vegOnly, Boolean available, String addressLine,
                              String city, Double lat, Double lng, String offer, Double ratingAvg) {}
  public record FoodReq(@NotNull Long restaurantId, @NotNull Long categoryId, @NotBlank String name, String description,
                        String imageUrl, @NotNull @PositiveOrZero Double price, Boolean veg, Boolean available, String customizations) {}
  public record CategoryReq(@NotBlank String name, String imageUrl) {}
  public record CouponAdminReq(@NotBlank String code, String description, @NotNull CouponType type, @NotNull @Positive Double discountValue,
                               Double minOrder, Double maxDiscount, String expiresAt, Boolean active, Integer usageLimit, Integer perUserLimit) {}

  // ---------- responses ----------
  public record UserDto(Long id, String name, String email, String phone, String role) {}
  public record AuthRes(String token, UserDto user) {}
  public record RestaurantDto(Long id, String name, String description, String imageUrl, String bannerUrl, String cuisines,
                              Double ratingAvg, Integer ratingCount, BigDecimal deliveryFee, Integer deliveryTimeMin, boolean vegOnly,
                              boolean available, String addressLine, String city, Double lat, Double lng, String offer) {}
  public record FoodDto(Long id, Long restaurantId, String restaurantName, Long categoryId, String categoryName, String name,
                        String description, BigDecimal price, boolean veg, boolean available, String imageUrl, String customizations) {}
  public record CategoryDto(Long id, String name, String imageUrl) {}
  public record AddressDto(Long id, String label, String line1, String line2, String city, String pincode, Double lat, Double lng, boolean defaultAddress) {}
  public record CouponDto(Long id, String code, String description, String type, BigDecimal discountValue, BigDecimal minOrder,
                          BigDecimal maxDiscount, Instant expiresAt, boolean active, Integer usageLimit, Integer perUserLimit, int usedCount) {}
  public record Pricing(BigDecimal subtotal, BigDecimal deliveryFee, BigDecimal tax, BigDecimal discount, BigDecimal total,
                        String couponCode, String couponMessage) {}
  public record CartItemDto(Long id, Long foodId, String name, String imageUrl, boolean veg, BigDecimal unitPrice, int quantity,
                            String selection, BigDecimal lineTotal) {}
  public record CartDto(Long restaurantId, String restaurantName, List<CartItemDto> items, Pricing pricing, int count) {}
  public record OrderItemDto(String name, int quantity, BigDecimal price, String selection) {}
  public record DeliveryDto(String status, Long partnerId, String partnerName, String partnerPhone, Double lat, Double lng,
                            Instant lastUpdate, Boolean simulated) {}
  public record OrderDto(Long id, String orderNo, Long restaurantId, String restaurantName, String restaurantImage, Double restaurantLat,
                         Double restaurantLng, String restaurantAddress, List<OrderItemDto> items, String address, Double destLat,
                         Double destLng, String customerName, String customerPhone, BigDecimal subtotal, BigDecimal deliveryFee,
                         BigDecimal tax, BigDecimal discount, BigDecimal total, String couponCode, String status, String paymentStatus,
                         String paymentMethod, Instant createdAt, DeliveryDto delivery, boolean reviewed) {}
}
