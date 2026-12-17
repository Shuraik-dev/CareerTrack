package com.careertrack.dto;

import com.careertrack.entity.MessageStatus;
import com.careertrack.entity.OutreachChannel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record OutreachMessageRequest(
        Long contactId,

        @Size(max = 120, message = "Recipient name must be at most 120 characters")
        String recipientName,

        @Size(max = 120, message = "Company must be at most 120 characters")
        String company,

        @NotNull(message = "Channel is required")
        OutreachChannel channel,

        @NotNull(message = "Message date is required")
        LocalDate messageDate,

        @NotBlank(message = "Message purpose is required")
        @Size(max = 200, message = "Purpose must be at most 200 characters")
        String purpose,

        String notes,

        @NotNull(message = "Message status is required")
        MessageStatus status,

        String replyNotes
) {
}
