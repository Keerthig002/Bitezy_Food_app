package com.foodie.security;

import com.foodie.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

@Service
public class JwtService {
  private final SecretKey key;
  private final long hours;

  public JwtService(@Value("${app.jwt-secret}") String secret, @Value("${app.jwt-expiry-hours}") long hours) {
    if (secret.getBytes(StandardCharsets.UTF_8).length < 32) throw new IllegalStateException("JWT_SECRET must be at least 32 characters");
    this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    this.hours = hours;
  }

  public String create(User u) {
    Instant now = Instant.now();
    return Jwts.builder().subject(String.valueOf(u.getId())).claim("role", u.getRole().name())
        .issuedAt(Date.from(now)).expiration(Date.from(now.plus(hours, ChronoUnit.HOURS))).signWith(key).compact();
  }

  public Claims parse(String token) {
    return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
  }
}
