package com.careertrack.service;

import com.careertrack.dto.JobApplicationRequest;
import com.careertrack.dto.JobApplicationResponse;
import com.careertrack.entity.ApplicationStatus;
import com.careertrack.entity.JobApplication;
import com.careertrack.entity.User;
import com.careertrack.exception.ResourceNotFoundException;
import com.careertrack.repository.JobApplicationRepository;
import com.careertrack.util.TextUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class JobApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final CurrentUserService currentUserService;

    public JobApplicationService(
            JobApplicationRepository applicationRepository,
            CurrentUserService currentUserService
    ) {
        this.applicationRepository = applicationRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<JobApplicationResponse> getAll(ApplicationStatus status, String search) {
        Long userId = currentUserService.getCurrentUserId();
        String query = search == null ? "" : search.trim().toLowerCase();

        return applicationRepository.findByUserIdOrderByApplicationDateDescIdDesc(userId).stream()
                .filter(app -> status == null || app.getStatus() == status)
                .filter(app -> query.isEmpty()
                        || app.getCompanyName().toLowerCase().contains(query)
                        || app.getJobPosition().toLowerCase().contains(query))
                .map(JobApplicationResponse::from)
                .toList();
    }

    @Transactional
    public JobApplicationResponse create(JobApplicationRequest request) {
        User user = currentUserService.getCurrentUser();
        JobApplication application = new JobApplication();
        application.setUser(user);
        applyRequest(application, request);
        return JobApplicationResponse.from(applicationRepository.save(application));
    }

    @Transactional
    public JobApplicationResponse update(Long id, JobApplicationRequest request) {
        JobApplication application = findOwnedApplication(id);
        applyRequest(application, request);
        return JobApplicationResponse.from(applicationRepository.save(application));
    }

    @Transactional
    public JobApplicationResponse updateStatus(Long id, ApplicationStatus status) {
        JobApplication application = findOwnedApplication(id);
        application.setStatus(status);
        return JobApplicationResponse.from(applicationRepository.save(application));
    }

    @Transactional
    public void delete(Long id) {
        JobApplication application = findOwnedApplication(id);
        applicationRepository.delete(application);
    }

    private JobApplication findOwnedApplication(Long id) {
        Long userId = currentUserService.getCurrentUserId();
        return applicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job application not found"));
    }

    private void applyRequest(JobApplication application, JobApplicationRequest request) {
        application.setCompanyName(request.companyName().trim());
        application.setJobPosition(request.jobPosition().trim());
        application.setJobLink(TextUtils.trimToNull(request.jobLink()));
        application.setJobDescription(TextUtils.trimToNull(request.jobDescription()));
        application.setApplicationDate(request.applicationDate());
        application.setStatus(request.status());
    }
}
