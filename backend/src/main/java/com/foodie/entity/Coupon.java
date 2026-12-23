package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "coupons") @Getter @Setter @NoArgsConstructor
public class Coupon {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @Column(unique = true) private String code;
  private String description;
  @Enumerated(EnumType.STRING) private CouponType type;
  private BigDecimal discountValue;
  private BigDecimal minOrder = BigDecimal.ZERO;
  private BigDecimal maxDiscount;
  private Instant expiresAt;
  private boolean active = true;
  private Integer usageLimit;
  private Integer perUserLimit;
  private int usedCount;
}
