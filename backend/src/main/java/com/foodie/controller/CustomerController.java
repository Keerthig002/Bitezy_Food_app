package com.foodie.controller;

import com.foodie.dto.Dtos.*;
import com.foodie.dto.J;
import com.foodie.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Everything under /api that requires the CUSTOMER role: addresses, cart, checkout, orders, payments. */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CustomerController {
  private final AccountService account;
  private final CartService cart;
  private final OrderService orders;
  private final PaymentService payments;

  // addresses
  @GetMapping("/addresses") public List<AddressDto> addresses(@AuthenticationPrincipal Long uid) { return account.list(uid); }
  @PostMapping("/addresses") public AddressDto addAddress(@AuthenticationPrincipal Long uid, @Valid @RequestBody AddressReq r) { return account.create(uid, r); }
  @PutMapping("/addresses/{id}") public AddressDto updateAddress(@AuthenticationPrincipal Long uid, @PathVariable Long id, @Valid @RequestBody AddressReq r) { return account.update(uid, id, r); }
  @DeleteMapping("/addresses/{id}") public Map<String, Object> deleteAddress(@AuthenticationPrincipal Long uid, @PathVariable Long id) { account.delete(uid, id); return J.of("ok", true); }
  @PatchMapping("/addresses/{id}/default") public Map<String, Object> defaultAddress(@AuthenticationPrincipal Long uid, @PathVariable Long id) { account.setDefault(uid, id); return J.of("ok", true); }

  // cart
  @GetMapping("/cart") public CartDto getCart(@AuthenticationPrincipal Long uid) { return cart.get(uid); }
  @PostMapping("/cart/items") public CartDto addItem(@AuthenticationPrincipal Long uid, @Valid @RequestBody CartAddReq r) { return cart.add(uid, r); }
  @PatchMapping("/cart/items/{id}") public CartDto setQty(@AuthenticationPrincipal Long uid, @PathVariable Long id, @Valid @RequestBody QtyReq r) { return cart.setQuantity(uid, id, r.quantity()); }
  @DeleteMapping("/cart/items/{id}") public CartDto removeItem(@AuthenticationPrincipal Long uid, @PathVariable Long id) { return cart.setQuantity(uid, id, 0); }
  @DeleteMapping("/cart") public CartDto clearCart(@AuthenticationPrincipal Long uid) { return cart.clear(uid); }

  // checkout
  @PostMapping("/checkout/quote") public Pricing quote(@AuthenticationPrincipal Long uid, @RequestBody CouponReq r) { return cart.quote(uid, r.couponCode()); }

  // orders
  @PostMapping("/orders") public OrderDto place(@AuthenticationPrincipal Long uid, @Valid @RequestBody OrderReq r) { return orders.create(uid, r); }
  @GetMapping("/orders") public List<OrderDto> myOrders(@AuthenticationPrincipal Long uid) { return orders.list(uid); }
  @GetMapping("/orders/{id}") public OrderDto order(@AuthenticationPrincipal Long uid, @PathVariable Long id) { return orders.get(uid, id); }
  @GetMapping("/orders/{id}/track") public OrderDto track(@AuthenticationPrincipal Long uid, @PathVariable Long id) { return orders.get(uid, id); }
  @PostMapping("/orders/{id}/cancel") public OrderDto cancel(@AuthenticationPrincipal Long uid, @PathVariable Long id) { return orders.cancel(uid, id); }
  @PostMapping("/orders/{id}/review") public Map<String, Object> review(@AuthenticationPrincipal Long uid, @PathVariable Long id, @Valid @RequestBody ReviewReq r) { orders.review(uid, id, r); return J.of("ok", true); }

  // payments
  @PostMapping("/payments/create") public Map<String, Object> createPayment(@AuthenticationPrincipal Long uid, @Valid @RequestBody PayCreateReq r) { return payments.create(uid, r.orderId()); }

  @PostMapping("/payments/verify")
  public ResponseEntity<Map<String, Object>> verify(@AuthenticationPrincipal Long uid, @Valid @RequestBody VerifyReq r) {
    Map<String, Object> res = payments.verify(uid, r);
    return ResponseEntity.status(Boolean.TRUE.equals(res.get("success")) ? HttpStatus.OK : HttpStatus.BAD_REQUEST).body(res);
  }

  @PostMapping("/payments/failed") public Map<String, Object> failed(@AuthenticationPrincipal Long uid, @Valid @RequestBody FailedReq r) { payments.failed(uid, r); return J.of("ok", true); }
  @GetMapping("/payments/{orderId}/status") public Map<String, Object> payStatus(@AuthenticationPrincipal Long uid, @PathVariable Long orderId) { return payments.status(uid, orderId); }

  /** Public (signature-checked) endpoint called by Razorpay. */
  @PostMapping("/payments/webhook")
  public Map<String, Object> webhook(@RequestBody String body, @RequestHeader(value = "X-Razorpay-Signature", required = false) String sig) {
    payments.webhook(body, sig);
    return J.of("ok", true);
  }
}
