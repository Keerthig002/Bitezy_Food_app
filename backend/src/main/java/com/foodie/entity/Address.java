package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "customer_addresses") @Getter @Setter @NoArgsConstructor
public class Address {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional = false) private User user;
  private String label;
  private String line1;
  private String line2;
  private String city;
  private String pincode;
  private Double lat;
  private Double lng;
  private boolean defaultAddress;
}
