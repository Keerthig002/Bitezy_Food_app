package com.foodie.repository;
import com.foodie.entity.*;
import com.foodie.entity.Enums.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

public interface CouponRepository extends JpaRepository<Coupon, Long> {
  Optional<Coupon> findByCodeIgnoreCase(String code);
  boolean existsByCodeIgnoreCase(String code);
  List<Coupon> findByActiveTrueOrderByIdDesc();
  @Modifying @Query("update Coupon c set c.usedCount = c.usedCount + 1 where c.id = :id")
  int incrementUsage(@Param("id") Long id);
}
