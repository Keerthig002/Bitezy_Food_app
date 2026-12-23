package com.foodie.repository;
import com.foodie.entity.*;
import com.foodie.entity.Enums.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
  @Query("""
    select r from Restaurant r where r.available = true
    and (lower(r.name) like lower(concat('%', :q, '%')) or lower(r.cuisines) like lower(concat('%', :q, '%'))
      or exists (select f.id from FoodItem f where f.restaurant = r and f.available = true
        and (lower(f.name) like lower(concat('%', :q, '%')) or lower(f.category.name) like lower(concat('%', :q, '%')))))
    and (:vegMode = 0 or (:vegMode = 1 and r.vegOnly = true) or (:vegMode = 2 and r.vegOnly = false))
    and lower(r.cuisines) like lower(concat('%', :cuisine, '%'))
    and r.ratingAvg >= :rating and r.deliveryTimeMin <= :maxTime
    and ('' in (:cities) or lower(trim(r.city)) in (:cities))
    """)
  List<Restaurant> search(@Param("q") String q, @Param("vegMode") int vegMode, @Param("cuisine") String cuisine,
      @Param("rating") double rating, @Param("maxTime") int maxTime, @Param("cities") List<String> cities, Sort sort);
}
