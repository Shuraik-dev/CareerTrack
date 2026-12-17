package com.careertrack.service;

import com.careertrack.dto.DashboardResponse;
import com.careertrack.dto.FollowUpResponse;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.MessageStatus;
import com.careertrack.repository.FollowUpRepository;
import com.careertrack.repository.JobApplicationRepository;
import com.careertrack.repository.OutreachMessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final JobApplicationRepository applicationRepository;
    private final OutreachMessageRepository messageRepository;
    private final FollowUpRepository followUpRepository;
    private final CurrentUserService currentUserService;

    public DashboardService(
            JobApplicationRepository applicationRepository,
            OutreachMessageRepository messageRepository,
            FollowUpRepository followUpRepository,
            CurrentUserService currentUserService
    ) {
        this.applicationRepository = applicationRepository;
        this.messageRepository = messageRepository;
        this.followUpRepository = followUpRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getSummary() {
        Long userId = currentUserService.getCurrentUserId();
        LocalDate today = LocalDate.now();

        long totalApplications = applicationRepository.countByUserId(userId);
        long interviews = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERVIEW);
        long rejections = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.REJECTED);

        long messagesSent = messageRepository.countByUserId(userId);
        long repliesReceived = messageRepository.countByUserIdAndStatus(userId, MessageStatus.REPLIED);

        List<FollowUpResponse> todayTasks = followUpRepository
                .findByUserIdAndCompletedFalseAndDueDateOrderByIdDesc(userId, today)
                .stream()
                .map(FollowUpResponse::from)
                .toList();

        List<FollowUpResponse> overdueTasks = followUpRepository
                .findByUserIdAndCompletedFalseAndDueDateBeforeOrderByDueDateAscIdDesc(userId, today)
                .stream()
                .map(FollowUpResponse::from)
                .toList();

        return new DashboardResponse(
                totalApplications,
                interviews,
                rejections,
                messagesSent,
                repliesReceived,
                todayTasks.size(),
                overdueTasks.size(),
                todayTasks,
                overdueTasks
        );
    }
}
