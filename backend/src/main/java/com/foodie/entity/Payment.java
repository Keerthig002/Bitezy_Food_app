package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "payments") @Getter @Setter @NoArgsConstructor
public class Payment {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional = false) private CustomerOrder order;
  @Column(unique = true) private String razorpayOrderId;
  private String razorpayPaymentId;
  private String signature;
  private BigDecimal amount;
  @Enumerated(EnumType.STRING) private PaymentRecordStatus status;
  private Instant createdAt = Instant.now();
}
