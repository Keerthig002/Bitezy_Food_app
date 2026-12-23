package com.foodie.websocket;

import com.foodie.repository.CustomerOrderRepository;
import com.foodie.repository.DeliveryAssignmentRepository;
import com.foodie.security.JwtService;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** STOMP over plain WebSocket at /ws. JWT is sent in the STOMP CONNECT header; subscriptions are authorised per order. */
@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
  private static final Pattern TOPIC = Pattern.compile("^/topic/orders/(\\d+)/(location|status)$");
  private final JwtService jwt;
  private final CustomerOrderRepository orders;
  private final DeliveryAssignmentRepository assignments;
  @Value("${app.cors-origins}") private String origins;

  @Override
  public void registerStompEndpoints(StompEndpointRegistry r) {
    r.addEndpoint("/ws").setAllowedOriginPatterns(Arrays.stream(origins.split(",")).map(String::trim).toArray(String[]::new));
  }

  @Override
  public void configureMessageBroker(MessageBrokerRegistry r) {
    r.enableSimpleBroker("/topic");
    r.setApplicationDestinationPrefixes("/app");
  }

  @Override
  public void configureClientInboundChannel(ChannelRegistration reg) {
    reg.interceptors(new ChannelInterceptor() {
      @Override
      public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor a = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (a == null || a.getCommand() == null) return message;
        if (StompCommand.CONNECT.equals(a.getCommand())) {
          String h = a.getFirstNativeHeader("Authorization");
          if (h == null || !h.startsWith("Bearer ")) throw new MessagingException("Unauthorized");
          try {
            Claims c = jwt.parse(h.substring(7));
            a.setUser(new UsernamePasswordAuthenticationToken(Long.valueOf(c.getSubject()), null,
                List.of(new SimpleGrantedAuthority("ROLE_" + c.get("role", String.class)))));
          } catch (Exception e) { throw new MessagingException("Unauthorized"); }
        } else if (StompCommand.SUBSCRIBE.equals(a.getCommand())) {
          if (!(a.getUser() instanceof Authentication auth)) throw new MessagingException("Unauthorized");
          Matcher m = TOPIC.matcher(a.getDestination() == null ? "" : a.getDestination());
          if (!m.matches() || !allowed(auth, Long.valueOf(m.group(1)))) throw new MessagingException("Forbidden");
        }
        return message;
      }
    });
  }

  private boolean allowed(Authentication auth, Long orderId) {
    Long uid = (Long) auth.getPrincipal();
    boolean admin = auth.getAuthorities().stream().anyMatch(g -> g.getAuthority().equals("ROLE_ADMIN"));
    boolean delivery = auth.getAuthorities().stream().anyMatch(g -> g.getAuthority().equals("ROLE_DELIVERY"));
    if (admin) return true;
    if (delivery) return assignments.findByOrderId(orderId).map(d -> d.getDeliveryUser().getId().equals(uid)).orElse(false);
    return orders.findByIdAndUserId(orderId, uid).isPresent();
  }
}
