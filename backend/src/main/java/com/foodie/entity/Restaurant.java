package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "restaurants") @Getter @Setter @NoArgsConstructor
public class Restaurant {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private String name;
  @Column(columnDefinition = "TEXT") private String description;
  private String imageUrl;
  private String bannerUrl;
  private String cuisines;
  private Double ratingAvg = 0.0;
  private Integer ratingCount = 0;
  private BigDecimal deliveryFee = BigDecimal.ZERO;
  private Integer deliveryTimeMin = 30;
  private boolean vegOnly;
  private boolean available = true;
  private String addressLine;
  private String city;
  private Double lat;
  private Double lng;
  private String offer;
}
