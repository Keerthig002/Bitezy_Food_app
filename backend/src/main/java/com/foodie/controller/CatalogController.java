package com.foodie.controller;

import com.foodie.dto.Dtos.*;
import com.foodie.service.CatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CatalogController {
  private final CatalogService catalog;

  @GetMapping("/restaurants")
  public List<RestaurantDto> restaurants(@RequestParam(required = false) String q, @RequestParam(required = false) Boolean veg,
      @RequestParam(required = false) String cuisine, @RequestParam(required = false) Double rating, @RequestParam(required = false) Integer maxTime,
      @RequestParam(required = false) String sort, @RequestParam(required = false) String city) {
    return catalog.restaurants(q, veg, cuisine, rating, maxTime, sort, city);
  }

  @GetMapping("/restaurants/cuisines") public List<String> cuisines() { return catalog.cuisines(); }
  @GetMapping("/restaurants/{id}") public RestaurantDto restaurant(@PathVariable Long id) { return catalog.restaurant(id); }
  @GetMapping("/restaurants/{id}/menu") public List<FoodDto> menu(@PathVariable Long id) { return catalog.menu(id); }

  @GetMapping("/foods")
  public List<FoodDto> foods(@RequestParam(required = false) String q, @RequestParam(required = false) Boolean veg,
      @RequestParam(required = false) Double minPrice, @RequestParam(required = false) Double maxPrice, @RequestParam(required = false) Double rating,
      @RequestParam(required = false) String cuisine, @RequestParam(required = false) Integer maxTime, @RequestParam(required = false) Long categoryId,
      @RequestParam(required = false) String city, @RequestParam(required = false) Integer limit) {
    return catalog.foods(q, veg, minPrice, maxPrice, rating, cuisine, maxTime, categoryId, city, limit);
  }

  @GetMapping("/foods/{id}") public FoodDto food(@PathVariable Long id) { return catalog.food(id); }
  @GetMapping("/categories") public List<CategoryDto> categories() { return catalog.categories(); }
  @GetMapping("/coupons/available") public List<CouponDto> coupons() { return catalog.availableCoupons(); }
}
