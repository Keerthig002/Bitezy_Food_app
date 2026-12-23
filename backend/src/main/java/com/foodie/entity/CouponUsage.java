package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "coupon_usages") @Getter @Setter @NoArgsConstructor
public class CouponUsage {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional = false) private Coupon coupon;
  @ManyToOne(optional = false) private User user;
  private Long orderId;
  private Instant usedAt = Instant.now();
}
