package com.careertrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record FollowUpRequest(
        @NotBlank(message = "Follow-up title is required")
        @Size(max = 200, message = "Title must be at most 200 characters")
        String title,

        @Size(max = 120, message = "Company must be at most 120 characters")
        String company,

        @NotNull(message = "Follow-up date is required")
        LocalDate dueDate,

        String notes
) {
}
