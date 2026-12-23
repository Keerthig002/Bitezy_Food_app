package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "users") @Getter @Setter @NoArgsConstructor
public class User {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  private String name;
  @Column(unique = true) private String email;
  private String phone;
  private String passwordHash;
  @Enumerated(EnumType.STRING) private Role role;
  private boolean enabled = true;
  private Instant createdAt = Instant.now();
}
