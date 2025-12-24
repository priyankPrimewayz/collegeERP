package com.college.erp.repository;

import com.college.erp.model.Notification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    @EntityGraph(attributePaths = {"user"})
    List<Notification> findByUserId(Long userId);
    
    @EntityGraph(attributePaths = {"user"})
    List<Notification> findByUserIdAndStatus(Long userId, Notification.NotificationStatus status);
    
    Long countByUserIdAndStatus(Long userId, Notification.NotificationStatus status);
}

