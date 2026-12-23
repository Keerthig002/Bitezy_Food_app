package com.foodie.service;

import com.foodie.dto.Dtos.*;
import com.foodie.dto.J;
import com.foodie.entity.*;
import com.foodie.entity.Enums.*;
import com.foodie.exception.ApiException;
import com.foodie.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.EnumSet;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DeliveryService {
  private final DeliveryAssignmentRepository assignments;
  private final DeliveryLocationRepository locations;
  private final CustomerOrderRepository orders;
  private final UserRepository users;
  private final OrderService orderService;
  private final SimpMessagingTemplate ws;

  @Transactional
  public OrderDto assign(Long orderId, Long partnerId) {
    CustomerOrder o = orders.findById(orderId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
    if (!EnumSet.of(OrderStatus.PLACED, OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY_FOR_PICKUP).contains(o.getStatus()))
      throw new ApiException(HttpStatus.CONFLICT, "A delivery partner can't be assigned to an order that is " + o.getStatus());
    User partner = users.findById(partnerId).filter(u -> u.getRole() == Role.DELIVERY && u.isEnabled())
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Delivery partner not found"));
    DeliveryAssignment d = assignments.findByOrderId(orderId).orElseGet(DeliveryAssignment::new);
    if (d.getId() != null && d.getStatus() != DeliveryStatus.ASSIGNED && d.getStatus() != DeliveryStatus.ACCEPTED)
      throw new ApiException(HttpStatus.CONFLICT, "This delivery is already in progress");
    d.setOrder(o); d.setDeliveryUser(partner); d.setStatus(DeliveryStatus.ASSIGNED); d.setAssignedAt(Instant.now());
    d.setLastLat(null); d.setLastLng(null); d.setLastLocationAt(null); d.setLastSimulated(null);
    assignments.save(d);
    orderService.publish(o);
    return orderService.map(o);
  }

  @Transactional(readOnly = true)
  public List<OrderDto> myOrders(Long partnerId) {
    return assignments.findByDeliveryUserIdOrderByIdDesc(partnerId).stream()
        .filter(d -> d.getOrder().getStatus() != OrderStatus.PENDING_PAYMENT)
        .map(d -> orderService.map(d.getOrder())).toList();
  }

  @Transactional
  public OrderDto updateStatus(Long partnerId, Long orderId, String status) {
    DeliveryAssignment d = mine(partnerId, orderId);
    CustomerOrder o = d.getOrder();
    if (o.getStatus() == OrderStatus.CANCELLED) throw new ApiException(HttpStatus.CONFLICT, "This order was cancelled");
    DeliveryStatus to;
    try { to = DeliveryStatus.valueOf(status); } catch (IllegalArgumentException e) { throw new ApiException(HttpStatus.BAD_REQUEST, "Unknown status"); }
    switch (to) {
      case ACCEPTED -> {
        require(d.getStatus() == DeliveryStatus.ASSIGNED, "Only newly assigned deliveries can be accepted");
        d.setStatus(DeliveryStatus.ACCEPTED);
      }
      case PICKED_UP -> {
        require(d.getStatus() == DeliveryStatus.ACCEPTED, "Accept the delivery first");
        require(o.getStatus() == OrderStatus.READY_FOR_PICKUP, "The restaurant has not marked this order Ready for Pickup yet");
        orderService.applyStatus(o, OrderStatus.OUT_FOR_DELIVERY);
        d.setStatus(DeliveryStatus.PICKED_UP);
      }
      case DELIVERED -> {
        require(d.getStatus() == DeliveryStatus.PICKED_UP, "Mark the order as picked up first");
        orderService.applyStatus(o, OrderStatus.DELIVERED);
      }
      default -> throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported status");
    }
    return orderService.map(o);
  }

  /** Stores the latest point and broadcasts it to customers subscribed to this order. */
  @Transactional
  public void updateLocation(Long partnerId, Long orderId, LocationReq r) {
    DeliveryAssignment d = mine(partnerId, orderId);
    require(d.getStatus() == DeliveryStatus.ACCEPTED || d.getStatus() == DeliveryStatus.PICKED_UP, "Location sharing is available after you accept the delivery");
    if (Math.abs(r.lat()) > 90 || Math.abs(r.lng()) > 180) throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid coordinates");
    boolean sim = Boolean.TRUE.equals(r.simulated());
    Instant now = Instant.now();
    d.setLastLat(r.lat()); d.setLastLng(r.lng()); d.setLastLocationAt(now); d.setLastSimulated(sim);
    DeliveryLocation l = new DeliveryLocation();
    l.setAssignmentId(d.getId()); l.setLat(r.lat()); l.setLng(r.lng()); l.setSimulated(sim); l.setRecordedAt(now);
    locations.save(l);
    ws.convertAndSend("/topic/orders/" + orderId + "/location", J.of("orderId", orderId, "lat", r.lat(), "lng", r.lng(), "simulated", sim, "at", now.toString()));
  }

  private DeliveryAssignment mine(Long partnerId, Long orderId) {
    DeliveryAssignment d = assignments.findByOrderId(orderId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Delivery not found"));
    if (!d.getDeliveryUser().getId().equals(partnerId)) throw new ApiException(HttpStatus.FORBIDDEN, "This delivery is not assigned to you");
    return d;
  }

  private void require(boolean ok, String msg) { if (!ok) throw new ApiException(HttpStatus.CONFLICT, msg); }
}
