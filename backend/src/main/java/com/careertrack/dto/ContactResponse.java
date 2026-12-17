package com.careertrack.dto;

import com.careertrack.entity.Contact;
import com.careertrack.entity.OutreachChannel;

import java.time.LocalDateTime;

public record ContactResponse(
        Long id,
        String name,
        String company,
        String designation,
        String contactDetails,
        OutreachChannel channel,
        LocalDateTime createdAt
) {
    public static ContactResponse from(Contact contact) {
        return new ContactResponse(
                contact.getId(),
                contact.getName(),
                contact.getCompany(),
                contact.getDesignation(),
                contact.getContactDetails(),
                contact.getChannel(),
                contact.getCreatedAt()
        );
    }
}
