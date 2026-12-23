package com.foodie.service;

import com.foodie.entity.Coupon;
import com.foodie.entity.Enums.CouponType;
import com.foodie.exception.ApiException;
import com.foodie.repository.CouponRepository;
import com.foodie.repository.CouponUsageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;

@Service
@RequiredArgsConstructor
public class CouponService {
  public record Applied(Coupon coupon, BigDecimal discount) {}

  private final CouponRepository coupons;
  private final CouponUsageRepository usages;

  /** Server-side validation. Throws ApiException(400) with a human-readable message. */
  public Applied validate(Long userId, BigDecimal subtotal, String code) {
    Coupon c = coupons.findByCodeIgnoreCase(code.trim()).orElseThrow(() -> bad("Invalid coupon code"));
    if (!c.isActive()) throw bad("This coupon is not active");
    if (c.getExpiresAt() != null && c.getExpiresAt().isBefore(Instant.now())) throw bad("This coupon has expired");
    if (c.getUsageLimit() != null && c.getUsedCount() >= c.getUsageLimit()) throw bad("This coupon is no longer available");
    if (c.getPerUserLimit() != null && usages.countByCouponIdAndUserId(c.getId(), userId) >= c.getPerUserLimit())
      throw bad("You have already used this coupon the maximum number of times");
    if (subtotal.compareTo(c.getMinOrder()) < 0) throw bad("Minimum order of ₹" + c.getMinOrder().stripTrailingZeros().toPlainString() + " required for this coupon");
    BigDecimal d = c.getType() == CouponType.PERCENT
        ? subtotal.multiply(c.getDiscountValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP)
        : c.getDiscountValue();
    if (c.getMaxDiscount() != null) d = d.min(c.getMaxDiscount());
    d = d.min(subtotal).setScale(2, RoundingMode.HALF_UP);
    return new Applied(c, d);
  }

  private ApiException bad(String m) { return new ApiException(HttpStatus.BAD_REQUEST, m); }
}
