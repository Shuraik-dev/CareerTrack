package com.careertrack.repository;

import com.careertrack.entity.MessageStatus;
import com.careertrack.entity.OutreachMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OutreachMessageRepository extends JpaRepository<OutreachMessage, Long> {
    List<OutreachMessage> findByUserIdOrderByMessageDateDescIdDesc(Long userId);
    Optional<OutreachMessage> findByIdAndUserId(Long id, Long userId);
    List<OutreachMessage> findByContactIdAndUserId(Long contactId, Long userId);
    long countByUserId(Long userId);
    long countByUserIdAndStatus(Long userId, MessageStatus status);
}
