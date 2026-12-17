package com.careertrack.dto;

import com.careertrack.entity.MessageStatus;
import com.careertrack.entity.OutreachChannel;
import com.careertrack.entity.OutreachMessage;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record OutreachMessageResponse(
        Long id,
        Long contactId,
        String recipientName,
        String company,
        OutreachChannel channel,
        LocalDate messageDate,
        String purpose,
        String notes,
        MessageStatus status,
        String replyNotes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static OutreachMessageResponse from(OutreachMessage message) {
        return new OutreachMessageResponse(
                message.getId(),
                message.getContact() != null ? message.getContact().getId() : null,
                message.getRecipientName(),
                message.getCompany(),
                message.getChannel(),
                message.getMessageDate(),
                message.getPurpose(),
                message.getNotes(),
                message.getStatus(),
                message.getReplyNotes(),
                message.getCreatedAt(),
                message.getUpdatedAt()
        );
    }
}
