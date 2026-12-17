package com.careertrack.dto;

import com.careertrack.entity.ApplicationStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record JobApplicationRequest(
        @NotBlank(message = "Company name is required")
        @Size(max = 120, message = "Company name must be at most 120 characters")
        String companyName,

        @NotBlank(message = "Job position is required")
        @Size(max = 120, message = "Job position must be at most 120 characters")
        String jobPosition,

        @Size(max = 500, message = "Job link must be at most 500 characters")
        String jobLink,

        String jobDescription,

        @NotNull(message = "Application date is required")
        LocalDate applicationDate,

        @NotNull(message = "Application status is required")
        ApplicationStatus status
) {
}
