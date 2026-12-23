package com.foodie.service;

import com.foodie.dto.Dtos.*;
import com.foodie.dto.Mapper;
import com.foodie.entity.Enums.Role;
import com.foodie.entity.PasswordResetToken;
import com.foodie.entity.User;
import com.foodie.exception.ApiException;
import com.foodie.repository.PasswordResetTokenRepository;
import com.foodie.repository.UserRepository;
import com.foodie.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {
  private static final Logger log = LoggerFactory.getLogger(AuthService.class);
  private final UserRepository users;
  private final PasswordResetTokenRepository tokens;
  private final PasswordEncoder encoder;
  private final JwtService jwt;
  @Value("${app.frontend-url}") private String frontendUrl;

  @Transactional
  public AuthRes register(RegisterReq r) {
    if (users.existsByEmailIgnoreCase(r.email())) throw new ApiException(HttpStatus.CONFLICT, "This email is already registered");
    User u = new User();
    u.setName(r.name().trim()); u.setEmail(r.email().trim().toLowerCase()); u.setPhone(r.phone());
    u.setPasswordHash(encoder.encode(r.password())); u.setRole(Role.CUSTOMER);
    return res(users.save(u));
  }

  public AuthRes login(LoginReq r, Role expected) {
    User u = users.findByEmailIgnoreCase(r.email().trim()).orElse(null);
    if (u == null || !u.isEnabled() || u.getRole() != expected || !encoder.matches(r.password(), u.getPasswordHash()))
      throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    return res(u);
  }

  public UserDto me(Long id) { return Mapper.user(users.findById(id).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Session expired"))); }

  @Transactional
  public UserDto updateProfile(Long id, ProfileReq r) {
    User u = users.findById(id).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Session expired"));
    String email = r.email().trim().toLowerCase();
    if (!email.equalsIgnoreCase(u.getEmail()) && users.existsByEmailIgnoreCase(email)) throw new ApiException(HttpStatus.CONFLICT, "Email already in use");
    u.setName(r.name().trim()); u.setPhone(r.phone()); u.setEmail(email);
    return Mapper.user(u);
  }

  @Transactional
  public void forgot(String email) {
    users.findByEmailIgnoreCase(email.trim()).ifPresent(u -> {
      PasswordResetToken t = new PasswordResetToken();
      t.setUser(u); t.setToken(UUID.randomUUID().toString().replace("-", "")); t.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
      tokens.save(t);
      // No SMTP is wired in: the link is written to the server log. Plug an email sender in here for production.
      log.info("PASSWORD RESET LINK for {}: {}/reset-password?token={}", u.getEmail(), frontendUrl, t.getToken());
    });
  }

  @Transactional
  public void reset(ResetReq r) {
    PasswordResetToken t = tokens.findByToken(r.token()).orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired reset link"));
    if (t.isUsed() || t.getExpiresAt().isBefore(Instant.now())) throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired reset link");
    t.getUser().setPasswordHash(encoder.encode(r.password()));
    t.setUsed(true);
  }

  private AuthRes res(User u) { return new AuthRes(jwt.create(u), Mapper.user(u)); }
}
