package com.careertrack.service;

import com.careertrack.dto.OutreachMessageRequest;
import com.careertrack.dto.OutreachMessageResponse;
import com.careertrack.entity.Contact;
import com.careertrack.entity.MessageStatus;
import com.careertrack.entity.OutreachChannel;
import com.careertrack.entity.OutreachMessage;
import com.careertrack.entity.User;
import com.careertrack.exception.BadRequestException;
import com.careertrack.exception.ResourceNotFoundException;
import com.careertrack.repository.ContactRepository;
import com.careertrack.repository.OutreachMessageRepository;
import com.careertrack.util.TextUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OutreachMessageService {

    private final OutreachMessageRepository messageRepository;
    private final ContactRepository contactRepository;
    private final CurrentUserService currentUserService;

    public OutreachMessageService(
            OutreachMessageRepository messageRepository,
            ContactRepository contactRepository,
            CurrentUserService currentUserService
    ) {
        this.messageRepository = messageRepository;
        this.contactRepository = contactRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<OutreachMessageResponse> getAll(MessageStatus status, OutreachChannel channel, String search) {
        Long userId = currentUserService.getCurrentUserId();
        String query = search == null ? "" : search.trim().toLowerCase();

        return messageRepository.findByUserIdOrderByMessageDateDescIdDesc(userId).stream()
                .filter(m -> status == null || m.getStatus() == status)
                .filter(m -> channel == null || m.getChannel() == channel)
                .filter(m -> query.isEmpty()
                        || m.getRecipientName().toLowerCase().contains(query)
                        || m.getCompany().toLowerCase().contains(query)
                        || m.getPurpose().toLowerCase().contains(query))
                .map(OutreachMessageResponse::from)
                .toList();
    }

    @Transactional
    public OutreachMessageResponse create(OutreachMessageRequest request) {
        User user = currentUserService.getCurrentUser();
        OutreachMessage message = new OutreachMessage();
        message.setUser(user);
        applyRequest(message, request, user.getId());
        return OutreachMessageResponse.from(messageRepository.save(message));
    }

    @Transactional
    public OutreachMessageResponse update(Long id, OutreachMessageRequest request) {
        Long userId = currentUserService.getCurrentUserId();
        OutreachMessage message = findOwnedMessage(id, userId);
        applyRequest(message, request, userId);
        return OutreachMessageResponse.from(messageRepository.save(message));
    }

    @Transactional
    public void delete(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        OutreachMessage message = findOwnedMessage(id, userId);
        messageRepository.delete(message);
    }

    private OutreachMessage findOwnedMessage(Long id, Long userId) {
        return messageRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Message record not found"));
    }

    private void applyRequest(OutreachMessage message, OutreachMessageRequest request, Long userId) {
        Contact contact = null;
        if (request.contactId() != null) {
            contact = contactRepository.findByIdAndUserId(request.contactId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Selected contact not found"));
        }

        String recipientName = TextUtils.trimToNull(request.recipientName());
        if (recipientName == null && contact != null) {
            recipientName = contact.getName();
        }
        if (recipientName == null) {
            throw new BadRequestException("Recipient name or contact is required");
        }

        String company = TextUtils.trimToNull(request.company());
        if (company == null && contact != null) {
            company = contact.getCompany();
        }
        if (company == null) {
            throw new BadRequestException("Company is required");
        }

        message.setContact(contact);
        message.setRecipientName(recipientName);
        message.setCompany(company);
        message.setChannel(request.channel());
        message.setMessageDate(request.messageDate());
        message.setPurpose(request.purpose().trim());
        message.setNotes(TextUtils.trimToNull(request.notes()));
        message.setStatus(request.status());
        message.setReplyNotes(TextUtils.trimToNull(request.replyNotes()));
    }
}
