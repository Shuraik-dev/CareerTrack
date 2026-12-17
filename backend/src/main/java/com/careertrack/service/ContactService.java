package com.careertrack.service;

import com.careertrack.dto.ContactRequest;
import com.careertrack.dto.ContactResponse;
import com.careertrack.entity.Contact;
import com.careertrack.entity.OutreachChannel;
import com.careertrack.entity.OutreachMessage;
import com.careertrack.entity.User;
import com.careertrack.exception.ResourceNotFoundException;
import com.careertrack.repository.ContactRepository;
import com.careertrack.repository.OutreachMessageRepository;
import com.careertrack.util.TextUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ContactService {

    private final ContactRepository contactRepository;
    private final OutreachMessageRepository messageRepository;
    private final CurrentUserService currentUserService;

    public ContactService(
            ContactRepository contactRepository,
            OutreachMessageRepository messageRepository,
            CurrentUserService currentUserService
    ) {
        this.contactRepository = contactRepository;
        this.messageRepository = messageRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<ContactResponse> getAll(OutreachChannel channel, String search) {
        Long userId = currentUserService.getCurrentUserId();
        String query = search == null ? "" : search.trim().toLowerCase();

        return contactRepository.findByUserIdOrderByIdDesc(userId).stream()
                .filter(c -> channel == null || c.getChannel() == channel)
                .filter(c -> query.isEmpty()
                        || c.getName().toLowerCase().contains(query)
                        || c.getCompany().toLowerCase().contains(query)
                        || (c.getDesignation() != null && c.getDesignation().toLowerCase().contains(query)))
                .map(ContactResponse::from)
                .toList();
    }

    @Transactional
    public ContactResponse create(ContactRequest request) {
        User user = currentUserService.getCurrentUser();
        Contact contact = new Contact();
        contact.setUser(user);
        applyRequest(contact, request);
        return ContactResponse.from(contactRepository.save(contact));
    }

    @Transactional
    public ContactResponse update(Long id, ContactRequest request) {
        Contact contact = findOwnedContact(id);
        applyRequest(contact, request);
        return ContactResponse.from(contactRepository.save(contact));
    }

    @Transactional
    public void delete(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        Contact contact = findOwnedContact(id);

        // Detach linked messages before deleting the contact so message history is preserved.
        List<OutreachMessage> linkedMessages = messageRepository.findByContactIdAndUserId(id, userId);
        for (OutreachMessage msg : linkedMessages) {
            msg.setContact(null);
        }
        messageRepository.saveAll(linkedMessages);

        contactRepository.delete(contact);
    }

    private Contact findOwnedContact(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        return contactRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Contact not found"));
    }

    private void applyRequest(Contact contact, ContactRequest request) {
        contact.setName(request.name().trim());
        contact.setCompany(request.company().trim());
        contact.setDesignation(TextUtils.trimToNull(request.designation()));
        contact.setContactDetails(request.contactDetails().trim());
        contact.setChannel(request.channel());
    }
}
