package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "reviews") @Getter @Setter @NoArgsConstructor
public class Review {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional = false) private User user;
  @ManyToOne(optional = false) private Restaurant restaurant;
  private Long orderId;
  private int rating;
  private String commentText;
  private Instant createdAt = Instant.now();
}
