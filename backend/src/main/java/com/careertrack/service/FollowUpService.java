package com.careertrack.service;

import com.careertrack.dto.FollowUpRequest;
import com.careertrack.dto.FollowUpResponse;
import com.careertrack.entity.FollowUp;
import com.careertrack.entity.User;
import com.careertrack.exception.ResourceNotFoundException;
import com.careertrack.repository.FollowUpRepository;
import com.careertrack.util.TextUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FollowUpService {

    private final FollowUpRepository followUpRepository;
    private final CurrentUserService currentUserService;

    public FollowUpService(FollowUpRepository followUpRepository, CurrentUserService currentUserService) {
        this.followUpRepository = followUpRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<FollowUpResponse> getAll() {
        Long userId = currentUserService.getCurrentUserId();
        return followUpRepository.findByUserIdOrderByCompletedAscDueDateAscIdDesc(userId).stream()
                .map(FollowUpResponse::from)
                .toList();
    }

    @Transactional
    public FollowUpResponse create(FollowUpRequest request) {
        User user = currentUserService.getCurrentUser();
        FollowUp followUp = new FollowUp();
        followUp.setUser(user);
        applyRequest(followUp, request);
        return FollowUpResponse.from(followUpRepository.save(followUp));
    }

    @Transactional
    public FollowUpResponse update(Long id, FollowUpRequest request) {
        FollowUp followUp = findOwnedFollowUp(id);
        applyRequest(followUp, request);
        return FollowUpResponse.from(followUpRepository.save(followUp));
    }

    @Transactional
    public FollowUpResponse toggleComplete(Long id) {
        FollowUp followUp = findOwnedFollowUp(id);
        boolean nextState = !followUp.isCompleted();
        followUp.setCompleted(nextState);
        followUp.setCompletedAt(nextState ? LocalDateTime.now() : null);
        return FollowUpResponse.from(followUpRepository.save(followUp));
    }

    @Transactional
    public void delete(Long id) {
        FollowUp followUp = findOwnedFollowUp(id);
        followUpRepository.delete(followUp);
    }

    private FollowUp findOwnedFollowUp(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        return followUpRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Follow-up not found"));
    }

    private void applyRequest(FollowUp followUp, FollowUpRequest request) {
        followUp.setTitle(request.title().trim());
        followUp.setCompany(TextUtils.trimToNull(request.company()));
        followUp.setDueDate(request.dueDate());
        followUp.setNotes(TextUtils.trimToNull(request.notes()));
    }
}
