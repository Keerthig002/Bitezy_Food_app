package com.foodie.controller;

import com.foodie.dto.Dtos.*;
import com.foodie.dto.J;
import com.foodie.service.AdminService;
import com.foodie.service.DeliveryService;
import com.foodie.service.OrderService;
import com.foodie.service.UploadService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
  private final AdminService admin;
  private final OrderService orders;
  private final DeliveryService delivery;
  private final UploadService uploads;

  @GetMapping("/dashboard/stats") public Map<String, Object> stats() { return admin.stats(); }

  @GetMapping("/restaurants") public List<RestaurantDto> restaurants() { return admin.restaurants(); }
  @PostMapping("/restaurants") public RestaurantDto addRestaurant(@Valid @RequestBody RestaurantReq r) { return admin.saveRestaurant(null, r); }
  @PutMapping("/restaurants/{id}") public RestaurantDto editRestaurant(@PathVariable Long id, @Valid @RequestBody RestaurantReq r) { return admin.saveRestaurant(id, r); }
  @DeleteMapping("/restaurants/{id}") public Map<String, Object> delRestaurant(@PathVariable Long id) { admin.deleteRestaurant(id); return J.of("ok", true); }

  @GetMapping("/foods") public List<FoodDto> foods(@RequestParam(required = false) Long restaurantId) { return admin.foods(restaurantId); }
  @PostMapping("/foods") public FoodDto addFood(@Valid @RequestBody FoodReq r) { return admin.saveFood(null, r); }
  @PutMapping("/foods/{id}") public FoodDto editFood(@PathVariable Long id, @Valid @RequestBody FoodReq r) { return admin.saveFood(id, r); }
  @DeleteMapping("/foods/{id}") public Map<String, Object> delFood(@PathVariable Long id) { admin.deleteFood(id); return J.of("ok", true); }

  @GetMapping("/categories") public List<CategoryDto> categories() { return admin.categories(); }
  @PostMapping("/categories") public CategoryDto addCategory(@Valid @RequestBody CategoryReq r) { return admin.saveCategory(null, r); }
  @PutMapping("/categories/{id}") public CategoryDto editCategory(@PathVariable Long id, @Valid @RequestBody CategoryReq r) { return admin.saveCategory(id, r); }
  @DeleteMapping("/categories/{id}") public Map<String, Object> delCategory(@PathVariable Long id) { admin.deleteCategory(id); return J.of("ok", true); }

  @GetMapping("/coupons") public List<CouponDto> coupons() { return admin.coupons(); }
  @PostMapping("/coupons") public CouponDto addCoupon(@Valid @RequestBody CouponAdminReq r) { return admin.saveCoupon(null, r); }
  @PutMapping("/coupons/{id}") public CouponDto editCoupon(@PathVariable Long id, @Valid @RequestBody CouponAdminReq r) { return admin.saveCoupon(id, r); }
  @DeleteMapping("/coupons/{id}") public Map<String, Object> delCoupon(@PathVariable Long id) { admin.deleteCoupon(id); return J.of("ok", true); }

  @GetMapping("/orders")
  public Map<String, Object> orders(@RequestParam(required = false) String status, @RequestParam(required = false) String q,
                                    @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) { return admin.orders(status, q, page, size); }
  @GetMapping("/orders/{id}") public OrderDto order(@PathVariable Long id) { return admin.order(id); }
  @PatchMapping("/orders/{id}/status") public OrderDto setStatus(@PathVariable Long id, @Valid @RequestBody StatusReq r) { return orders.adminSetStatus(id, r.status()); }
  @PostMapping("/orders/{id}/cancel") public OrderDto cancel(@PathVariable Long id) { return orders.adminSetStatus(id, "CANCELLED"); }
  @PostMapping("/orders/{id}/assign") public OrderDto assign(@PathVariable Long id, @Valid @RequestBody AssignReq r) { return delivery.assign(id, r.deliveryUserId()); }

  @GetMapping("/customers") public List<Map<String, Object>> customers() { return admin.customers(); }
  @GetMapping("/customers/{id}/orders") public List<OrderDto> customerOrders(@PathVariable Long id) { return admin.customerOrders(id); }

  @GetMapping("/delivery-partners") public List<UserDto> partners() { return admin.partners(); }
  @PostMapping("/delivery-partners") public UserDto addPartner(@Valid @RequestBody PartnerReq r) { return admin.createPartner(r); }
  @GetMapping("/deliveries/active") public List<Map<String, Object>> active() { return admin.activeDeliveries(); }

  @PostMapping("/uploads") public Map<String, Object> upload(@RequestParam("file") MultipartFile file) { return J.of("url", uploads.save(file)); }
}
