package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "delivery_assignments") @Getter @Setter @NoArgsConstructor
public class DeliveryAssignment {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @OneToOne(optional = false) @JoinColumn(name = "order_id", unique = true) private CustomerOrder order;
  @ManyToOne(optional = false) @JoinColumn(name = "delivery_user_id") private User deliveryUser;
  @Enumerated(EnumType.STRING) private DeliveryStatus status;
  private Instant assignedAt = Instant.now();
  private Double lastLat;
  private Double lastLng;
  private Instant lastLocationAt;
  private Boolean lastSimulated;
}
