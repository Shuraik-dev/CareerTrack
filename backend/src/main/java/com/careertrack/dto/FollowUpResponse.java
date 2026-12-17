package com.careertrack.dto;

import com.careertrack.entity.FollowUp;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record FollowUpResponse(
        Long id,
        String title,
        String company,
        LocalDate dueDate,
        String notes,
        boolean completed,
        LocalDateTime completedAt,
        LocalDateTime createdAt
) {
    public static FollowUpResponse from(FollowUp followUp) {
        return new FollowUpResponse(
                followUp.getId(),
                followUp.getTitle(),
                followUp.getCompany(),
                followUp.getDueDate(),
                followUp.getNotes(),
                followUp.isCompleted(),
                followUp.getCompletedAt(),
                followUp.getCreatedAt()
        );
    }
}
