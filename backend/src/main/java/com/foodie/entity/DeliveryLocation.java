package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "delivery_locations") @Getter @Setter @NoArgsConstructor
public class DeliveryLocation {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private Long assignmentId;
  private Double lat;
  private Double lng;
  private boolean simulated;
  private Instant recordedAt = Instant.now();
}
