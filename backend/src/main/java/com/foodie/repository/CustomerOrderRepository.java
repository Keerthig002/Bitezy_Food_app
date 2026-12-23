package com.foodie.repository;
import com.foodie.entity.*;
import com.foodie.entity.Enums.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {
  Optional<CustomerOrder> findByIdAndUserId(Long id, Long userId);
  List<CustomerOrder> findByUserIdAndStatusNotOrderByIdDesc(Long userId, OrderStatus status);
  List<CustomerOrder> findByUserIdAndStatus(Long userId, OrderStatus status);
  List<CustomerOrder> findByStatusAndCreatedAtBefore(OrderStatus status, Instant before);
  List<CustomerOrder> findTop10ByStatusNotOrderByIdDesc(OrderStatus status);
  long countByUserIdAndStatusNot(Long userId, OrderStatus status);
  long countByStatusIn(Collection<OrderStatus> statuses);
  @Query("select coalesce(sum(o.total), 0) from CustomerOrder o where o.status in :statuses")
  BigDecimal sumTotal(@Param("statuses") Collection<OrderStatus> statuses);
  @Query("select coalesce(sum(o.total), 0) from CustomerOrder o where o.user.id = :uid and o.status = :status")
  BigDecimal sumByUserAndStatus(@Param("uid") Long uid, @Param("status") OrderStatus status);
  @Query("""
    select o from CustomerOrder o where o.status <> :excluded
    and (:all = true or o.status = :status)
    and (lower(o.orderNo) like lower(concat('%', :q, '%')) or lower(o.user.name) like lower(concat('%', :q, '%'))
      or lower(o.restaurant.name) like lower(concat('%', :q, '%')))
    order by o.id desc
    """)
  Page<CustomerOrder> adminSearch(@Param("excluded") OrderStatus excluded, @Param("all") boolean all, @Param("status") OrderStatus status, @Param("q") String q, Pageable pageable);
}
