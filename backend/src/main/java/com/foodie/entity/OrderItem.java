package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "order_items") @Getter @Setter @NoArgsConstructor
public class OrderItem {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional = false) private CustomerOrder order;
  @Column(name = "food_item_id") private Long foodItemId;
  private String name;
  private BigDecimal price;
  private int quantity;
  private String selection = "";
}
