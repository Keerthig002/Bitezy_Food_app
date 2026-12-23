package com.foodie.repository;
import com.foodie.entity.*;
import com.foodie.entity.Enums.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

public interface DeliveryAssignmentRepository extends JpaRepository<DeliveryAssignment, Long> {
  Optional<DeliveryAssignment> findByOrderId(Long orderId);
  List<DeliveryAssignment> findByDeliveryUserIdOrderByIdDesc(Long userId);
  List<DeliveryAssignment> findByStatusInOrderByIdDesc(Collection<DeliveryStatus> statuses);
}
