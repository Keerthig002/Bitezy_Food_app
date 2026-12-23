package com.foodie.controller;

import com.foodie.dto.Dtos.*;
import com.foodie.dto.J;
import com.foodie.service.DeliveryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/delivery")
@RequiredArgsConstructor
public class DeliveryController {
  private final DeliveryService delivery;

  @GetMapping("/orders") public List<OrderDto> orders(@AuthenticationPrincipal Long uid) { return delivery.myOrders(uid); }
  @PostMapping("/orders/{id}/accept") public OrderDto accept(@AuthenticationPrincipal Long uid, @PathVariable Long id) { return delivery.updateStatus(uid, id, "ACCEPTED"); }
  @PatchMapping("/orders/{id}/status") public OrderDto status(@AuthenticationPrincipal Long uid, @PathVariable Long id, @Valid @RequestBody StatusReq r) { return delivery.updateStatus(uid, id, r.status()); }
  @PostMapping("/orders/{id}/location") public Map<String, Object> location(@AuthenticationPrincipal Long uid, @PathVariable Long id, @Valid @RequestBody LocationReq r) { delivery.updateLocation(uid, id, r); return J.of("ok", true); }
}
