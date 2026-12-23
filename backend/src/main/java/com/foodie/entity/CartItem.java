package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "cart_items") @Getter @Setter @NoArgsConstructor
public class CartItem {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional = false) private Cart cart;
  @ManyToOne(optional = false) @JoinColumn(name = "food_item_id") private FoodItem food;
  private int quantity;
  private String selection = "";
  private BigDecimal extraPrice = BigDecimal.ZERO;
}
