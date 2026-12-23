package com.foodie.service;

import com.foodie.dto.Dtos.*;
import com.foodie.dto.Mapper;
import com.foodie.exception.ApiException;
import com.foodie.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CatalogService {
  private final RestaurantRepository restaurants;
  private final FoodItemRepository foods;
  private final CategoryRepository categories;
  private final CouponRepository coupons;

  private static String nz(String s) { return s == null ? "" : s.trim(); }
  private static int mode(Boolean veg) { return veg == null ? 0 : veg ? 1 : 2; }

  // Match older free-text restaurant locations without rewriting stored addresses.
  private static List<String> cityNames(String city) {
    String name = nz(city).toLowerCase(Locale.ROOT);
    return switch (name) {
      case "bengaluru", "bangalore", "benglore" -> List.of("bengaluru", "bangalore", "benglore");
      default -> List.of(name);
    };
  }

  public List<RestaurantDto> restaurants(String q, Boolean veg, String cuisine, Double rating, Integer maxTime, String sort, String city) {
    Sort s = switch (nz(sort)) {
      case "time" -> Sort.by("deliveryTimeMin");
      case "fee" -> Sort.by("deliveryFee");
      default -> Sort.by(Sort.Direction.DESC, "ratingAvg");
    };
    return restaurants.search(nz(q), mode(veg), nz(cuisine), rating == null ? 0 : rating, maxTime == null ? 10000 : maxTime, cityNames(city), s)
        .stream().map(Mapper::restaurant).toList();
  }

  public RestaurantDto restaurant(Long id) {
    return Mapper.restaurant(restaurants.findById(id).filter(r -> r.isAvailable()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Restaurant not found")));
  }

  public List<FoodDto> menu(Long restaurantId) {
    return foods.findByRestaurantIdOrderByCategoryNameAscNameAsc(restaurantId).stream().map(Mapper::food).toList();
  }

  public List<FoodDto> foods(String q, Boolean veg, Double minPrice, Double maxPrice, Double rating, String cuisine, Integer maxTime,
                             Long categoryId, String city, Integer limit) {
    int lim = Math.max(1, Math.min(limit == null ? 60 : limit, 200));
    return foods.search(nz(q), mode(veg), BigDecimal.valueOf(minPrice == null ? 0 : minPrice), BigDecimal.valueOf(maxPrice == null ? 1_000_000 : maxPrice),
        rating == null ? 0 : rating, maxTime == null ? 10000 : maxTime, nz(cuisine), categoryId == null ? 0 : categoryId, cityNames(city), PageRequest.of(0, lim))
        .stream().map(Mapper::food).toList();
  }

  public FoodDto food(Long id) {
    return Mapper.food(foods.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not found")));
  }

  public List<CategoryDto> categories() { return categories.findAllByOrderByNameAsc().stream().map(Mapper::category).toList(); }

  public List<String> cuisines() {
    TreeSet<String> set = new TreeSet<>();
    restaurants.findAll().forEach(r -> { if (r.getCuisines() != null) for (String c : r.getCuisines().split(",")) if (!c.isBlank()) set.add(c.trim()); });
    return new ArrayList<>(set);
  }

  public List<CouponDto> availableCoupons() {
    java.time.Instant now = java.time.Instant.now();
    return coupons.findByActiveTrueOrderByIdDesc().stream()
        .filter(c -> (c.getExpiresAt() == null || c.getExpiresAt().isAfter(now)) && (c.getUsageLimit() == null || c.getUsedCount() < c.getUsageLimit()))
        .map(Mapper::coupon).toList();
  }
}
