package com.foodie;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class BitezyApplication {
  public static void main(String[] args) { SpringApplication.run(BitezyApplication.class, args); }
}
