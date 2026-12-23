package com.foodie.service;

import com.foodie.dto.Dtos.*;
import com.foodie.dto.J;
import com.foodie.dto.Mapper;
import com.foodie.entity.*;
import com.foodie.entity.Enums.*;
import com.foodie.exception.ApiException;
import com.foodie.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

import static com.foodie.entity.Enums.OrderStatus.*;

@Service
@RequiredArgsConstructor
public class OrderService {
  /** Allowed status transitions (state machine). */
  private static final Map<OrderStatus, Set<OrderStatus>> NEXT = Map.of(
      PENDING_PAYMENT, Set.of(CANCELLED),
      PLACED, Set.of(CONFIRMED, CANCELLED),
      CONFIRMED, Set.of(PREPARING, CANCELLED),
      PREPARING, Set.of(READY_FOR_PICKUP, CANCELLED),
      READY_FOR_PICKUP, Set.of(OUT_FOR_DELIVERY, CANCELLED),
      OUT_FOR_DELIVERY, Set.of(DELIVERED));

  private final CustomerOrderRepository orders;
  private final CartRepository carts;
  private final AddressRepository addresses;
  private final UserRepository users;
  private final CouponService couponService;
  private final PricingService pricing;
  private final CouponRepository coupons;
  private final CouponUsageRepository usages;
  private final DeliveryAssignmentRepository assignments;
  private final RestaurantRepository restaurants;
  private final ReviewRepository reviews;
  private final SimpMessagingTemplate ws;

  @Transactional
  public OrderDto create(Long uid, OrderReq r) {
    Cart cart = carts.findByUserId(uid).orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Your cart is empty"));
    if (cart.getItems().isEmpty() || cart.getRestaurant() == null) throw new ApiException(HttpStatus.BAD_REQUEST, "Your cart is empty");
    Restaurant rest = cart.getRestaurant();
    if (!rest.isAvailable()) throw new ApiException(HttpStatus.BAD_REQUEST, rest.getName() + " is not accepting orders right now");
    for (CartItem i : cart.getItems())
      if (!i.getFood().isAvailable()) throw new ApiException(HttpStatus.BAD_REQUEST, i.getFood().getName() + " is no longer available. Please update your cart.");
    Address a = addresses.findByIdAndUserId(r.addressId(), uid).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Delivery address not found"));
    User u = users.findById(uid).orElseThrow();

    // abandon any earlier unpaid attempts so only one pending order exists
    orders.findByUserIdAndStatus(uid, PENDING_PAYMENT).forEach(o -> o.setStatus(CANCELLED));

    Pricing base = pricing.compute(cart, BigDecimal.ZERO, null, null);
    BigDecimal discount = BigDecimal.ZERO;
    String code = null;
    if (r.couponCode() != null && !r.couponCode().isBlank()) {
      var ap = couponService.validate(uid, base.subtotal(), r.couponCode());
      discount = ap.discount();
      code = ap.coupon().getCode();
    }
    Pricing p = pricing.compute(cart, discount, code, null);

    CustomerOrder o = new CustomerOrder();
    o.setOrderNo("BZ" + Long.toString(System.currentTimeMillis(), 36).toUpperCase() + new Random().nextInt(10));
    o.setUser(u); o.setRestaurant(rest);
    o.setAddressSnapshot(String.join(", ", Arrays.asList(a.getLabel(), a.getLine1(), a.getLine2(), a.getCity() + " - " + a.getPincode()).stream()
        .filter(s -> s != null && !s.isBlank()).toList()));
    o.setDestLat(a.getLat()); o.setDestLng(a.getLng()); o.setCustomerPhone(u.getPhone());
    o.setSubtotal(p.subtotal()); o.setDeliveryFee(p.deliveryFee()); o.setTax(p.tax()); o.setDiscount(p.discount()); o.setTotal(p.total());
    o.setCouponCode(code);
    o.setPaymentMethod(r.paymentMethod());
    boolean cod = r.paymentMethod() == PaymentMethod.COD;
    o.setStatus(cod ? PLACED : PENDING_PAYMENT);
    o.setPaymentStatus(cod ? Enums.PaymentStatus.COD : Enums.PaymentStatus.PENDING);
    for (CartItem ci : cart.getItems()) {
      OrderItem oi = new OrderItem();
      oi.setOrder(o); oi.setFoodItemId(ci.getFood().getId()); oi.setName(ci.getFood().getName());
      oi.setPrice(ci.getFood().getPrice().add(ci.getExtraPrice())); oi.setQuantity(ci.getQuantity()); oi.setSelection(ci.getSelection());
      o.getItems().add(oi);
    }
    orders.save(o);
    if (cod) onPlaced(o);
    return map(o);
  }

  /** Called once when an order becomes PLACED (COD at creation, online after verified payment). */
  @Transactional
  public void onPlaced(CustomerOrder o) {
    carts.findByUserId(o.getUser().getId()).ifPresent(c -> { c.getItems().clear(); c.setRestaurant(null); });
    if (o.getCouponCode() != null) coupons.findByCodeIgnoreCase(o.getCouponCode()).ifPresent(c -> {
      coupons.incrementUsage(c.getId());
      CouponUsage cu = new CouponUsage();
      cu.setCoupon(c); cu.setUser(o.getUser()); cu.setOrderId(o.getId());
      usages.save(cu);
    });
    publish(o);
  }

  @Transactional
  public void markPlacedAfterPayment(CustomerOrder o) {
    o.setPaymentStatus(Enums.PaymentStatus.PAID);
    o.setStatus(PLACED);
    o.setUpdatedAt(Instant.now());
    onPlaced(o);
  }

  @Transactional(readOnly = true)
  public List<OrderDto> list(Long uid) {
    return orders.findByUserIdAndStatusNotOrderByIdDesc(uid, PENDING_PAYMENT).stream().map(this::map).toList();
  }

  @Transactional(readOnly = true)
  public OrderDto get(Long uid, Long id) { return map(mine(uid, id)); }

  @Transactional
  public OrderDto cancel(Long uid, Long id) {
    CustomerOrder o = mine(uid, id);
    if (!EnumSet.of(PENDING_PAYMENT, PLACED, CONFIRMED).contains(o.getStatus()))
      throw new ApiException(HttpStatus.CONFLICT, "This order can no longer be cancelled because it is already being prepared");
    applyStatus(o, CANCELLED);
    return map(o);
  }

  @Transactional
  public void review(Long uid, Long id, ReviewReq r) {
    CustomerOrder o = mine(uid, id);
    if (o.getStatus() != DELIVERED) throw new ApiException(HttpStatus.CONFLICT, "You can review an order after it is delivered");
    if (o.isReviewed()) throw new ApiException(HttpStatus.CONFLICT, "You have already reviewed this order");
    Review rv = new Review();
    rv.setUser(o.getUser()); rv.setRestaurant(o.getRestaurant()); rv.setOrderId(o.getId()); rv.setRating(r.rating()); rv.setCommentText(r.comment());
    reviews.save(rv);
    Restaurant rest = o.getRestaurant();
    int cnt = rest.getRatingCount() + 1;
    rest.setRatingAvg(Math.round((rest.getRatingAvg() * rest.getRatingCount() + r.rating()) / cnt * 10) / 10.0);
    rest.setRatingCount(cnt);
    restaurants.save(rest);
    o.setReviewed(true);
  }

  /** Validated status change used by admin, customer cancel and delivery flows. */
  @Transactional
  public void applyStatus(CustomerOrder o, OrderStatus to) {
    if (!NEXT.getOrDefault(o.getStatus(), Set.of()).contains(to))
      throw new ApiException(HttpStatus.CONFLICT, "Cannot change order from " + o.getStatus() + " to " + to);
    if (to == OUT_FOR_DELIVERY && assignments.findByOrderId(o.getId()).isEmpty())
      throw new ApiException(HttpStatus.CONFLICT, "Assign a delivery partner before sending the order out for delivery");
    o.setStatus(to);
    o.setUpdatedAt(Instant.now());
    if (to == CANCELLED && o.getPaymentStatus() == Enums.PaymentStatus.PAID) o.setPaymentStatus(Enums.PaymentStatus.REFUND_PENDING);
    if (to == DELIVERED) {
      if (o.getPaymentStatus() == Enums.PaymentStatus.COD) o.setPaymentStatus(Enums.PaymentStatus.PAID);
      assignments.findByOrderId(o.getId()).ifPresent(d -> d.setStatus(DeliveryStatus.DELIVERED));
    }
    orders.save(o);
    publish(o);
  }

  @Transactional
  public OrderDto adminSetStatus(Long id, String status) {
    CustomerOrder o = orders.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
    OrderStatus to;
    try { to = OrderStatus.valueOf(status); } catch (IllegalArgumentException e) { throw new ApiException(HttpStatus.BAD_REQUEST, "Unknown status"); }
    applyStatus(o, to);
    return map(o);
  }

  void publish(CustomerOrder o) {
    // Subscribers fetch the order immediately, so the change must already be committed.
    TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
      @Override public void afterCommit() {
        ws.convertAndSend("/topic/orders/" + o.getId() + "/status",
            J.of("orderId", o.getId(), "status", o.getStatus().name(), "paymentStatus", o.getPaymentStatus().name()));
      }
    });
  }

  public OrderDto map(CustomerOrder o) { return Mapper.order(o, assignments.findByOrderId(o.getId()).orElse(null)); }

  private CustomerOrder mine(Long uid, Long id) {
    return orders.findByIdAndUserId(id, uid).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
  }

  /** Unpaid online orders are abandoned after 30 minutes. */
  @Scheduled(fixedRate = 600_000)
  @Transactional
  public void expireUnpaid() {
    orders.findByStatusAndCreatedAtBefore(PENDING_PAYMENT, Instant.now().minus(30, ChronoUnit.MINUTES)).forEach(o -> o.setStatus(CANCELLED));
  }
}
