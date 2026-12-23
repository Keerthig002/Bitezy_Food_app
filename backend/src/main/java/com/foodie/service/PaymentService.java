package com.foodie.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.foodie.dto.Dtos.*;
import com.foodie.dto.J;
import com.foodie.entity.CustomerOrder;
import com.foodie.entity.Enums.*;
import com.foodie.entity.Payment;
import com.foodie.entity.User;
import com.foodie.exception.ApiException;
import com.foodie.repository.CustomerOrderRepository;
import com.foodie.repository.PaymentRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaymentService {
  private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
  private final PaymentRepository payments;
  private final CustomerOrderRepository orders;
  private final OrderService orderService;
  private final ObjectMapper mapper;
  @Value("${app.razorpay.key-id}") private String keyId;
  @Value("${app.razorpay.key-secret}") private String keySecret;
  @Value("${app.razorpay.webhook-secret}") private String webhookSecret;

  /** Creates (or re-uses) a Razorpay order for an order awaiting payment. Amount comes from the DB order, never the client. */
  @Transactional
  public Map<String, Object> create(Long uid, Long orderId) {
    if (keyId.isBlank() || keySecret.isBlank())
      throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Online payment is not configured on the server. Choose Cash on Delivery or add Razorpay keys.");
    CustomerOrder o = orders.findByIdAndUserId(orderId, uid).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
    if (o.getStatus() != OrderStatus.PENDING_PAYMENT || o.getPaymentMethod() != PaymentMethod.ONLINE)
      throw new ApiException(HttpStatus.CONFLICT, "This order is not awaiting payment");
    Payment p = payments.findFirstByOrderIdAndStatusOrderByIdDesc(o.getId(), PaymentRecordStatus.CREATED).orElse(null);
    if (p == null) {
      try {
        RazorpayClient client = new RazorpayClient(keyId, keySecret);
        JSONObject req = new JSONObject();
        req.put("amount", o.getTotal().movePointRight(2).setScale(0, RoundingMode.HALF_UP).longValueExact());
        req.put("currency", "INR");
        req.put("receipt", o.getOrderNo());
        com.razorpay.Order ro = client.orders.create(req);
        p = new Payment();
        p.setOrder(o); p.setRazorpayOrderId(ro.get("id")); p.setAmount(o.getTotal()); p.setStatus(PaymentRecordStatus.CREATED);
        payments.save(p);
      } catch (RazorpayException e) {
        log.error("Razorpay order creation failed", e);
        throw new ApiException(HttpStatus.BAD_GATEWAY, "Could not start the payment. Please try again.");
      }
    }
    User u = o.getUser();
    return J.of("keyId", keyId, "razorpayOrderId", p.getRazorpayOrderId(), "amount", p.getAmount().movePointRight(2).longValue(), "currency", "INR",
        "orderId", o.getId(), "orderNo", o.getOrderNo(), "name", u.getName(), "email", u.getEmail(), "phone", u.getPhone());
  }

  /** Verifies the HMAC-SHA256 signature with the secret key. Returns success=false (and marks FAILED) on mismatch. */
  @Transactional
  public Map<String, Object> verify(Long uid, VerifyReq r) {
    Payment p = payments.findByRazorpayOrderId(r.razorpayOrderId()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Payment not found"));
    CustomerOrder o = p.getOrder();
    if (!o.getUser().getId().equals(uid) || !o.getId().equals(r.orderId()))
      throw new ApiException(HttpStatus.FORBIDDEN, "This payment does not belong to the order");
    if (p.getStatus() == PaymentRecordStatus.PAID) return J.of("success", true, "orderId", o.getId(), "message", "Payment already verified");
    String expected = hmac(r.razorpayOrderId() + "|" + r.razorpayPaymentId(), keySecret);
    if (!MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), r.razorpaySignature().getBytes(StandardCharsets.UTF_8))) {
      p.setStatus(PaymentRecordStatus.FAILED);
      if (o.getStatus() == OrderStatus.PENDING_PAYMENT) o.setPaymentStatus(com.foodie.entity.Enums.PaymentStatus.FAILED);
      return J.of("success", false, "orderId", o.getId(), "message", "Payment verification failed");
    }
    markPaid(p, r.razorpayPaymentId(), r.razorpaySignature());
    return J.of("success", true, "orderId", o.getId(), "message", "Payment successful");
  }

  @Transactional
  public void failed(Long uid, FailedReq r) {
    CustomerOrder o = orders.findByIdAndUserId(r.orderId(), uid).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
    payments.findFirstByOrderIdAndStatusOrderByIdDesc(o.getId(), PaymentRecordStatus.CREATED).ifPresent(p -> p.setStatus(PaymentRecordStatus.FAILED));
    if (o.getStatus() == OrderStatus.PENDING_PAYMENT) o.setPaymentStatus(com.foodie.entity.Enums.PaymentStatus.FAILED);
  }

  @Transactional(readOnly = true)
  public Map<String, Object> status(Long uid, Long orderId) {
    CustomerOrder o = orders.findByIdAndUserId(orderId, uid).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
    return J.of("orderId", o.getId(), "orderStatus", o.getStatus().name(), "paymentStatus", o.getPaymentStatus().name());
  }

  /** Safety net: Razorpay calls this if the browser closed before /verify. Signature of the raw body is checked. */
  @Transactional
  public void webhook(String body, String signature) {
    if (webhookSecret.isBlank()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Webhook not configured");
    if (signature == null || !MessageDigest.isEqual(hmac(body, webhookSecret).getBytes(StandardCharsets.UTF_8), signature.getBytes(StandardCharsets.UTF_8)))
      throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid signature");
    try {
      JsonNode root = mapper.readTree(body);
      String event = root.path("event").asText();
      if (!event.equals("payment.captured") && !event.equals("order.paid")) return;
      JsonNode pay = root.path("payload").path("payment").path("entity");
      payments.findByRazorpayOrderId(pay.path("order_id").asText()).ifPresent(p -> {
        if (p.getStatus() != PaymentRecordStatus.PAID) markPaid(p, pay.path("id").asText(), null);
      });
    } catch (ApiException e) { throw e; }
    catch (Exception e) { throw new ApiException(HttpStatus.BAD_REQUEST, "Malformed webhook payload"); }
  }

  private void markPaid(Payment p, String paymentId, String signature) {
    p.setRazorpayPaymentId(paymentId); p.setSignature(signature); p.setStatus(PaymentRecordStatus.PAID);
    CustomerOrder o = p.getOrder();
    if (o.getStatus() == OrderStatus.PENDING_PAYMENT) orderService.markPlacedAfterPayment(o);
    else o.setPaymentStatus(com.foodie.entity.Enums.PaymentStatus.REFUND_PENDING); // paid after the order was cancelled/expired
  }

  private static String hmac(String data, String secret) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
    } catch (Exception e) { throw new IllegalStateException(e); }
  }
}
