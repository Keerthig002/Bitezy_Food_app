package com.foodie.config;

import com.foodie.entity.Address;
import com.foodie.entity.Enums.Role;
import com.foodie.entity.User;
import com.foodie.repository.AddressRepository;
import com.foodie.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Creates the admin from environment variables (never hardcoded) and optional demo accounts. */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
  private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
  private final UserRepository users;
  private final AddressRepository addresses;
  private final PasswordEncoder encoder;
  @Value("${app.admin-email}") private String adminEmail;
  @Value("${app.admin-password}") private String adminPassword;
  @Value("${app.seed-demo-users}") private boolean demo;
  @Value("${app.demo-password}") private String demoPassword;

  @Override
  public void run(String... args) {
    if (adminPassword == null || adminPassword.isBlank()) {
      log.warn("ADMIN_PASSWORD is not set - no admin account will be created.");
    } else if (!users.existsByEmailIgnoreCase(adminEmail)) {
      create("Administrator", adminEmail, "0000000000", adminPassword, Role.ADMIN);
      log.info("Admin account created: {}", adminEmail);
    }
    if (demo && demoPassword.isBlank()) {
      log.warn("Set DEMO_PASSWORD to seed new demo accounts. Existing accounts are unchanged.");
    } else if (demo) {
      if (!users.existsByEmailIgnoreCase("customer@bitezy.local")) {
        User c = create("Demo Customer", "customer@bitezy.local", "9876543210", demoPassword, Role.CUSTOMER);
        Address a = new Address();
        a.setUser(c); a.setLabel("Home"); a.setLine1("12, 5th Cross, Koramangala"); a.setCity("Bengaluru"); a.setPincode("560034");
        a.setLat(12.9360); a.setLng(77.6270); a.setDefaultAddress(true);
        addresses.save(a);
      }
      if (!users.existsByEmailIgnoreCase("delivery@bitezy.local"))
        create("Demo Rider", "delivery@bitezy.local", "9123456780", demoPassword, Role.DELIVERY);
      log.warn("Demo users are enabled (SEED_DEMO_USERS=true). Disable in production.");
    }
  }

  private User create(String name, String email, String phone, String pw, Role role) {
    User u = new User();
    u.setName(name); u.setEmail(email.toLowerCase()); u.setPhone(phone); u.setPasswordHash(encoder.encode(pw)); u.setRole(role);
    return users.save(u);
  }
}
