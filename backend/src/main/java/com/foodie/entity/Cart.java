package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "carts") @Getter @Setter @NoArgsConstructor
public class Cart {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @OneToOne(optional = false) @JoinColumn(name = "user_id", unique = true) private User user;
  @ManyToOne @JoinColumn(name = "restaurant_id") private Restaurant restaurant;
  @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
  @OrderBy("id") private List<CartItem> items = new ArrayList<>();
}
