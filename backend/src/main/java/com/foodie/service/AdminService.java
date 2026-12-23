package com.foodie.service;

import com.foodie.dto.Dtos.*;
import com.foodie.dto.J;
import com.foodie.dto.Mapper;
import com.foodie.entity.*;
import com.foodie.entity.Enums.*;
import com.foodie.exception.ApiException;
import com.foodie.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AdminService {
  private static final List<OrderStatus> PENDING = List.of(OrderStatus.PLACED, OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY_FOR_PICKUP, OrderStatus.OUT_FOR_DELIVERY);
  private final RestaurantRepository restaurants;
  private final FoodItemRepository foods;
  private final CategoryRepository categories;
  private final CouponRepository coupons;
  private final CustomerOrderRepository orders;
  private final UserRepository users;
  private final DeliveryAssignmentRepository assignments;
  private final OrderService orderService;
  private final PasswordEncoder encoder;

  // ---- dashboard ----
  public Map<String, Object> stats() {
    return J.of("restaurants", restaurants.count(), "foodItems", foods.count(), "customers", users.countByRole(Role.CUSTOMER),
        "orders", orders.count() - orders.countByStatusIn(List.of(OrderStatus.PENDING_PAYMENT)),
        "pendingOrders", orders.countByStatusIn(PENDING), "completedOrders", orders.countByStatusIn(List.of(OrderStatus.DELIVERED)),
        "totalSales", orders.sumTotal(List.of(OrderStatus.DELIVERED)),
        "recentOrders", orders.findTop10ByStatusNotOrderByIdDesc(OrderStatus.PENDING_PAYMENT).stream().map(orderService::map).toList());
  }

  // ---- restaurants ----
  public List<RestaurantDto> restaurants() { return restaurants.findAll().stream().sorted(Comparator.comparing(Restaurant::getId).reversed()).map(Mapper::restaurant).toList(); }

  @Transactional
  public RestaurantDto saveRestaurant(Long id, RestaurantReq q) {
    Restaurant r = id == null ? new Restaurant() : restaurants.findById(id).orElseThrow(() -> nf("Restaurant"));
    r.setName(q.name().trim()); r.setDescription(q.description()); r.setImageUrl(q.imageUrl()); r.setBannerUrl(q.bannerUrl());
    r.setCuisines(q.cuisines().trim());
    r.setDeliveryFee(q.deliveryFee() == null ? BigDecimal.ZERO : BigDecimal.valueOf(q.deliveryFee()));
    r.setDeliveryTimeMin(q.deliveryTimeMin() == null ? 30 : q.deliveryTimeMin());
    r.setVegOnly(Boolean.TRUE.equals(q.vegOnly())); r.setAvailable(q.available() == null || q.available());
    r.setAddressLine(q.addressLine()); r.setCity(q.city()); r.setLat(q.lat()); r.setLng(q.lng()); r.setOffer(blankToNull(q.offer()));
    if (q.ratingAvg() != null) r.setRatingAvg(Math.max(0, Math.min(5, q.ratingAvg())));
    return Mapper.restaurant(restaurants.save(r));
  }

  public void deleteRestaurant(Long id) { restaurants.deleteById(id); restaurants.flush(); }

  // ---- foods ----
  public List<FoodDto> foods(Long restaurantId) {
    return (restaurantId == null ? foods.findAll() : foods.findByRestaurantIdOrderByCategoryNameAscNameAsc(restaurantId)).stream()
        .sorted(Comparator.comparing(FoodItem::getId).reversed()).map(Mapper::food).toList();
  }

  @Transactional
  public FoodDto saveFood(Long id, FoodReq q) {
    FoodItem f = id == null ? new FoodItem() : foods.findById(id).orElseThrow(() -> nf("Food item"));
    f.setRestaurant(restaurants.findById(q.restaurantId()).orElseThrow(() -> nf("Restaurant")));
    f.setCategory(categories.findById(q.categoryId()).orElseThrow(() -> nf("Category")));
    f.setName(q.name().trim()); f.setDescription(q.description()); f.setPrice(BigDecimal.valueOf(q.price()).setScale(2, java.math.RoundingMode.HALF_UP));
    f.setVeg(q.veg() == null || q.veg()); f.setAvailable(q.available() == null || q.available()); f.setImageUrl(q.imageUrl());
    f.setCustomizations(blankToNull(q.customizations()));
    return Mapper.food(foods.save(f));
  }

  public void deleteFood(Long id) { foods.deleteById(id); foods.flush(); }

  // ---- categories ----
  public List<CategoryDto> categories() { return categories.findAllByOrderByNameAsc().stream().map(Mapper::category).toList(); }

  @Transactional
  public CategoryDto saveCategory(Long id, CategoryReq q) {
    Category c = id == null ? new Category() : categories.findById(id).orElseThrow(() -> nf("Category"));
    c.setName(q.name().trim()); c.setImageUrl(q.imageUrl());
    return Mapper.category(categories.save(c));
  }

  public void deleteCategory(Long id) { categories.deleteById(id); categories.flush(); }

  // ---- coupons ----
  public List<CouponDto> coupons() { return coupons.findAll().stream().sorted(Comparator.comparing(Coupon::getId).reversed()).map(Mapper::coupon).toList(); }

  @Transactional
  public CouponDto saveCoupon(Long id, CouponAdminReq q) {
    String code = q.code().trim().toUpperCase();
    coupons.findByCodeIgnoreCase(code).ifPresent(x -> { if (!x.getId().equals(id)) throw new ApiException(HttpStatus.CONFLICT, "A coupon with this code already exists"); });
    if (q.type() == CouponType.PERCENT && q.discountValue() > 100) throw new ApiException(HttpStatus.BAD_REQUEST, "Percentage cannot exceed 100");
    Coupon c = id == null ? new Coupon() : coupons.findById(id).orElseThrow(() -> nf("Coupon"));
    c.setCode(code); c.setDescription(q.description()); c.setType(q.type()); c.setDiscountValue(BigDecimal.valueOf(q.discountValue()));
    c.setMinOrder(q.minOrder() == null ? BigDecimal.ZERO : BigDecimal.valueOf(q.minOrder()));
    c.setMaxDiscount(q.maxDiscount() == null ? null : BigDecimal.valueOf(q.maxDiscount()));
    c.setExpiresAt(q.expiresAt() == null || q.expiresAt().isBlank() ? null : Instant.parse(q.expiresAt()));
    c.setActive(q.active() == null || q.active()); c.setUsageLimit(q.usageLimit()); c.setPerUserLimit(q.perUserLimit());
    return Mapper.coupon(coupons.save(c));
  }

  public void deleteCoupon(Long id) { coupons.deleteById(id); coupons.flush(); }

  // ---- orders ----
  public Map<String, Object> orders(String status, String q, int page, int size) {
    boolean all = status == null || status.isBlank() || status.equals("ALL");
    OrderStatus st = all ? OrderStatus.PLACED : OrderStatus.valueOf(status);
    var p = orders.adminSearch(OrderStatus.PENDING_PAYMENT, all, st, q == null ? "" : q.trim(), PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100)));
    return J.of("items", p.getContent().stream().map(orderService::map).toList(), "page", p.getNumber(), "totalPages", p.getTotalPages(), "total", p.getTotalElements());
  }

  public OrderDto order(Long id) { return orderService.map(orders.findById(id).orElseThrow(() -> nf("Order"))); }

  // ---- customers & delivery partners ----
  public List<Map<String, Object>> customers() {
    return users.findByRoleOrderByIdDesc(Role.CUSTOMER).stream().map(u -> J.of("id", u.getId(), "name", u.getName(), "email", u.getEmail(), "phone", u.getPhone(),
        "joinedAt", u.getCreatedAt(), "orderCount", orders.countByUserIdAndStatusNot(u.getId(), OrderStatus.PENDING_PAYMENT),
        "totalSpent", orders.sumByUserAndStatus(u.getId(), OrderStatus.DELIVERED))).toList();
  }

  public List<OrderDto> customerOrders(Long userId) {
    return orders.findByUserIdAndStatusNotOrderByIdDesc(userId, OrderStatus.PENDING_PAYMENT).stream().map(orderService::map).toList();
  }

  public List<UserDto> partners() { return users.findByRoleOrderByIdDesc(Role.DELIVERY).stream().map(Mapper::user).toList(); }

  @Transactional
  public UserDto createPartner(PartnerReq r) {
    if (users.existsByEmailIgnoreCase(r.email())) throw new ApiException(HttpStatus.CONFLICT, "Email already registered");
    User u = new User();
    u.setName(r.name().trim()); u.setEmail(r.email().trim().toLowerCase()); u.setPhone(r.phone()); u.setPasswordHash(encoder.encode(r.password())); u.setRole(Role.DELIVERY);
    return Mapper.user(users.save(u));
  }

  public List<Map<String, Object>> activeDeliveries() {
    return assignments.findByStatusInOrderByIdDesc(List.of(DeliveryStatus.ASSIGNED, DeliveryStatus.ACCEPTED, DeliveryStatus.PICKED_UP)).stream().map(d -> J.of(
        "orderId", d.getOrder().getId(), "orderNo", d.getOrder().getOrderNo(), "orderStatus", d.getOrder().getStatus().name(), "status", d.getStatus().name(),
        "partnerId", d.getDeliveryUser().getId(), "partnerName", d.getDeliveryUser().getName(), "lat", d.getLastLat(), "lng", d.getLastLng(),
        "lastUpdate", d.getLastLocationAt(), "simulated", d.getLastSimulated())).toList();
  }

  private static ApiException nf(String what) { return new ApiException(HttpStatus.NOT_FOUND, what + " not found"); }
  private static String blankToNull(String s) { return s == null || s.isBlank() ? null : s.trim(); }
}
