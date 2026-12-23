package com.foodie.controller;

import com.foodie.dto.Dtos.*;
import com.foodie.dto.J;
import com.foodie.entity.Enums.Role;
import com.foodie.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
  private final AuthService auth;

  @PostMapping("/register") public AuthRes register(@Valid @RequestBody RegisterReq r) { return auth.register(r); }
  @PostMapping("/login") public AuthRes login(@Valid @RequestBody LoginReq r) { return auth.login(r, Role.CUSTOMER); }
  @PostMapping("/admin/login") public AuthRes adminLogin(@Valid @RequestBody LoginReq r) { return auth.login(r, Role.ADMIN); }
  @PostMapping("/delivery/login") public AuthRes deliveryLogin(@Valid @RequestBody LoginReq r) { return auth.login(r, Role.DELIVERY); }
  @GetMapping("/me") public UserDto me(@AuthenticationPrincipal Long uid) { return auth.me(uid); }
  @PutMapping("/me") public UserDto update(@AuthenticationPrincipal Long uid, @Valid @RequestBody ProfileReq r) { return auth.updateProfile(uid, r); }

  @PostMapping("/forgot-password")
  public Map<String, Object> forgot(@Valid @RequestBody ForgotReq r) {
    auth.forgot(r.email());
    return J.of("message", "If that email is registered, a reset link has been sent.");
  }

  @PostMapping("/reset-password")
  public Map<String, Object> reset(@Valid @RequestBody ResetReq r) {
    auth.reset(r);
    return J.of("message", "Password updated. You can log in now.");
  }
}
