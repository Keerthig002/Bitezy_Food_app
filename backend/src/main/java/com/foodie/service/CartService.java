package com.foodie.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.foodie.dto.Dtos.*;
import com.foodie.entity.*;
import com.foodie.exception.ApiException;
import com.foodie.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CartService {
  private final CartRepository carts;
  private final FoodItemRepository foods;
  private final UserRepository users;
  private final PricingService pricing;
  private final CouponService couponService;
  private final ObjectMapper mapper;

  @Transactional(readOnly = true)
  public CartDto get(Long uid) { return view(carts.findByUserId(uid).orElse(null)); }

  @Transactional
  public CartDto add(Long uid, CartAddReq r) {
    FoodItem f = foods.findById(r.foodItemId()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not found"));
    if (!f.isAvailable() || !f.getRestaurant().isAvailable()) throw new ApiException(HttpStatus.BAD_REQUEST, "This item is currently unavailable");
    Cart cart = carts.findByUserId(uid).orElseGet(() -> { Cart c = new Cart(); c.setUser(users.getReferenceById(uid)); return c; });
    if (cart.getRestaurant() != null && !cart.getItems().isEmpty() && !cart.getRestaurant().getId().equals(f.getRestaurant().getId())) {
      if (Boolean.TRUE.equals(r.replace())) cart.getItems().clear();
      else throw new ApiException(HttpStatus.CONFLICT, "Your cart has items from " + cart.getRestaurant().getName() + ". Clear it and add from " + f.getRestaurant().getName() + "?", "CART_CONFLICT");
    }
    cart.setRestaurant(f.getRestaurant());
    Object[] sel = resolve(f, r.selections());
    String label = (String) sel[0];
    BigDecimal extra = (BigDecimal) sel[1];
    int q = r.quantity() == null ? 1 : r.quantity();
    Optional<CartItem> existing = cart.getItems().stream().filter(i -> i.getFood().getId().equals(f.getId()) && Objects.equals(i.getSelection(), label)).findFirst();
    if (existing.isPresent()) existing.get().setQuantity(Math.min(20, existing.get().getQuantity() + q));
    else {
      CartItem ci = new CartItem();
      ci.setCart(cart); ci.setFood(f); ci.setQuantity(q); ci.setSelection(label); ci.setExtraPrice(extra);
      cart.getItems().add(ci);
    }
    return view(carts.save(cart));
  }

  @Transactional
  public CartDto setQuantity(Long uid, Long itemId, int qty) {
    Cart cart = carts.findByUserId(uid).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cart is empty"));
    CartItem item = cart.getItems().stream().filter(i -> i.getId().equals(itemId)).findFirst().orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not in cart"));
    if (qty <= 0) cart.getItems().remove(item); else item.setQuantity(Math.min(qty, 20));
    if (cart.getItems().isEmpty()) cart.setRestaurant(null);
    return view(carts.save(cart));
  }

  @Transactional
  public CartDto clear(Long uid) {
    carts.findByUserId(uid).ifPresent(c -> { c.getItems().clear(); c.setRestaurant(null); });
    return view(null);
  }

  /** Quote with optional coupon. Invalid coupons raise a 400 with a clear message. */
  @Transactional(readOnly = true)
  public Pricing quote(Long uid, String code) {
    Cart cart = carts.findByUserId(uid).orElse(null);
    if (cart == null || cart.getItems().isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "Your cart is empty");
    Pricing base = pricing.compute(cart, BigDecimal.ZERO, null, null);
    if (code == null || code.isBlank()) return base;
    var ap = couponService.validate(uid, base.subtotal(), code);
    return pricing.compute(cart, ap.discount(), ap.coupon().getCode(), "Coupon " + ap.coupon().getCode() + " applied. You saved ₹" + ap.discount().stripTrailingZeros().toPlainString());
  }

  private CartDto view(Cart cart) {
    if (cart == null || cart.getItems().isEmpty())
      return new CartDto(null, null, List.of(), pricing.compute(new Cart(), BigDecimal.ZERO, null, null), 0);
    List<CartItemDto> items = cart.getItems().stream().map(i -> {
      BigDecimal unit = i.getFood().getPrice().add(i.getExtraPrice());
      return new CartItemDto(i.getId(), i.getFood().getId(), i.getFood().getName(), i.getFood().getImageUrl(), i.getFood().isVeg(), unit,
          i.getQuantity(), i.getSelection(), unit.multiply(BigDecimal.valueOf(i.getQuantity())));
    }).toList();
    int count = items.stream().mapToInt(CartItemDto::quantity).sum();
    return new CartDto(cart.getRestaurant().getId(), cart.getRestaurant().getName(), items, pricing.compute(cart, BigDecimal.ZERO, null, null), count);
  }

  /** Validates chosen options against the item's customization JSON; returns [label, extraPrice]. */
  private Object[] resolve(FoodItem f, Map<String, String> selections) {
    String json = f.getCustomizations();
    if (json == null || json.isBlank()) return new Object[]{"", BigDecimal.ZERO};
    try {
      List<Map<String, Object>> groups = mapper.readValue(json, new TypeReference<>() {});
      List<String> parts = new ArrayList<>();
      BigDecimal extra = BigDecimal.ZERO;
      for (Map<String, Object> g : groups) {
        String name = String.valueOf(g.get("name"));
        String chosen = selections == null ? null : selections.get(name);
        if (chosen == null || chosen.isBlank()) {
          if (Boolean.TRUE.equals(g.get("required"))) throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose: " + name);
          continue;
        }
        @SuppressWarnings("unchecked") List<Map<String, Object>> opts = (List<Map<String, Object>>) g.get("options");
        Map<String, Object> opt = opts.stream().filter(o -> chosen.equals(String.valueOf(o.get("label")))).findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid option for " + name));
        extra = extra.add(new BigDecimal(String.valueOf(opt.get("price"))));
        parts.add(name + ": " + chosen);
      }
      return new Object[]{String.join(", ", parts), extra.setScale(2, java.math.RoundingMode.HALF_UP)};
    } catch (ApiException e) { throw e; }
    catch (Exception e) { throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "This item has invalid customization settings"); }
  }
}
