package com.careertrack.dto;

import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.JobApplication;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record JobApplicationResponse(
        Long id,
        String companyName,
        String jobPosition,
        String jobLink,
        String jobDescription,
        LocalDate applicationDate,
        ApplicationStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static JobApplicationResponse from(JobApplication app) {
        return new JobApplicationResponse(
                app.getId(),
                app.getCompanyName(),
                app.getJobPosition(),
                app.getJobLink(),
                app.getJobDescription(),
                app.getApplicationDate(),
                app.getStatus(),
                app.getCreatedAt(),
                app.getUpdatedAt()
        );
    }
}
