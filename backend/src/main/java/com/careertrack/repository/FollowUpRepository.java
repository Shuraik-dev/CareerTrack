package com.careertrack.repository;

import com.careertrack.entity.FollowUp;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface FollowUpRepository extends JpaRepository<FollowUp, Long> {
    List<FollowUp> findByUserIdOrderByCompletedAscDueDateAscIdDesc(Long userId);
    Optional<FollowUp> findByIdAndUserId(Long id, Long userId);
    List<FollowUp> findByUserIdAndCompletedFalseAndDueDateOrderByIdDesc(Long userId, LocalDate dueDate);
    List<FollowUp> findByUserIdAndCompletedFalseAndDueDateBeforeOrderByDueDateAscIdDesc(Long userId, LocalDate date);
    long countByUserIdAndCompletedFalseAndDueDate(Long userId, LocalDate dueDate);
    long countByUserIdAndCompletedFalseAndDueDateBefore(Long userId, LocalDate date);
}
