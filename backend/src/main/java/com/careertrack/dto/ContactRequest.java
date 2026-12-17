package com.careertrack.dto;

import com.careertrack.entity.OutreachChannel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ContactRequest(
        @NotBlank(message = "Contact name is required")
        @Size(max = 120, message = "Name must be at most 120 characters")
        String name,

        @NotBlank(message = "Company is required")
        @Size(max = 120, message = "Company must be at most 120 characters")
        String company,

        @Size(max = 120, message = "Designation must be at most 120 characters")
        String designation,

        @NotBlank(message = "Contact details are required")
        @Size(max = 255, message = "Contact details must be at most 255 characters")
        String contactDetails,

        @NotNull(message = "Outreach channel is required")
        OutreachChannel channel
) {
}
