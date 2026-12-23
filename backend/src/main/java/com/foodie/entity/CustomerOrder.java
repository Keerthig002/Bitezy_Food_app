package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "orders") @Getter @Setter @NoArgsConstructor
public class CustomerOrder {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @Column(unique = true) private String orderNo;
  @ManyToOne(optional = false) private User user;
  @ManyToOne(optional = false) private Restaurant restaurant;
  @Column(columnDefinition = "TEXT") private String addressSnapshot;
  private Double destLat;
  private Double destLng;
  private String customerPhone;
  private BigDecimal subtotal;
  private BigDecimal deliveryFee;
  private BigDecimal tax;
  private BigDecimal discount = BigDecimal.ZERO;
  private BigDecimal total;
  private String couponCode;
  @Enumerated(EnumType.STRING) private OrderStatus status;
  @Enumerated(EnumType.STRING) private PaymentStatus paymentStatus;
  @Enumerated(EnumType.STRING) private PaymentMethod paymentMethod;
  private boolean reviewed;
  private Instant createdAt = Instant.now();
  private Instant updatedAt = Instant.now();
  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
  @OrderBy("id") private List<OrderItem> items = new ArrayList<>();
}
