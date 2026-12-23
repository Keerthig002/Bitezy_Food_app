package com.foodie.service;

import com.foodie.dto.Dtos.Pricing;
import com.foodie.entity.Cart;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** The only place order amounts are computed. Prices always come from the database. */
@Service
public class PricingService {
  public static final BigDecimal TAX_RATE = new BigDecimal("0.05");

  public Pricing compute(Cart cart, BigDecimal discount, String couponCode, String message) {
    BigDecimal sub = cart.getItems().stream()
        .map(i -> i.getFood().getPrice().add(i.getExtraPrice()).multiply(BigDecimal.valueOf(i.getQuantity())))
        .reduce(BigDecimal.ZERO, BigDecimal::add).setScale(2, RoundingMode.HALF_UP);
    BigDecimal fee = cart.getItems().isEmpty() || cart.getRestaurant() == null ? BigDecimal.ZERO : cart.getRestaurant().getDeliveryFee();
    BigDecimal disc = discount == null ? BigDecimal.ZERO : discount.min(sub);
    BigDecimal taxable = sub.subtract(disc).max(BigDecimal.ZERO);
    BigDecimal tax = taxable.multiply(TAX_RATE).setScale(2, RoundingMode.HALF_UP);
    BigDecimal total = taxable.add(fee).add(tax).setScale(2, RoundingMode.HALF_UP);
    return new Pricing(sub, fee.setScale(2, RoundingMode.HALF_UP), tax, disc.setScale(2, RoundingMode.HALF_UP), total, couponCode, message);
  }
}
