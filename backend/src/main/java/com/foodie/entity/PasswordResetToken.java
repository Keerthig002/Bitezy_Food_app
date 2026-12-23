package com.foodie.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import com.foodie.entity.Enums.*;

@Entity @Table(name = "password_reset_tokens") @Getter @Setter @NoArgsConstructor
public class PasswordResetToken {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional = false) private User user;
  private String token;
  private Instant expiresAt;
  private boolean used;
}
