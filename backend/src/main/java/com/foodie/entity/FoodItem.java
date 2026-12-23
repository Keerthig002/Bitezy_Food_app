package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "food_items") @Getter @Setter @NoArgsConstructor
public class FoodItem {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional = false) private Restaurant restaurant;
  @ManyToOne(optional = false) private Category category;
  private String name;
  @Column(columnDefinition = "TEXT") private String description;
  private BigDecimal price;
  private boolean veg = true;
  private boolean available = true;
  private String imageUrl;
  @Column(columnDefinition = "TEXT") private String customizations;
}
