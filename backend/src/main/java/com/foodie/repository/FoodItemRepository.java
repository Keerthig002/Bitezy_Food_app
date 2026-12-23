package com.foodie.repository;
import com.foodie.entity.*;
import com.foodie.entity.Enums.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {
  @Query("""
    select f from FoodItem f join f.restaurant r join f.category c
    where r.available = true and f.available = true
    and (lower(f.name) like lower(concat('%', :q, '%')) or lower(r.name) like lower(concat('%', :q, '%'))
      or lower(r.cuisines) like lower(concat('%', :q, '%')) or lower(c.name) like lower(concat('%', :q, '%')))
    and (:vegMode = 0 or (:vegMode = 1 and f.veg = true) or (:vegMode = 2 and f.veg = false))
    and f.price >= :minPrice and f.price <= :maxPrice
    and r.ratingAvg >= :rating and r.deliveryTimeMin <= :maxTime
    and lower(r.cuisines) like lower(concat('%', :cuisine, '%'))
    and (:categoryId = 0 or c.id = :categoryId)
    and ('' in (:cities) or lower(trim(r.city)) in (:cities))
    order by r.ratingAvg desc, f.id asc
    """)
  List<FoodItem> search(@Param("q") String q, @Param("vegMode") int vegMode, @Param("minPrice") BigDecimal minPrice,
      @Param("maxPrice") BigDecimal maxPrice, @Param("rating") double rating, @Param("maxTime") int maxTime,
      @Param("cuisine") String cuisine, @Param("categoryId") long categoryId, @Param("cities") List<String> cities, Pageable pageable);
  List<FoodItem> findByRestaurantIdOrderByCategoryNameAscNameAsc(Long restaurantId);
  long countByRestaurantId(Long restaurantId);
}
