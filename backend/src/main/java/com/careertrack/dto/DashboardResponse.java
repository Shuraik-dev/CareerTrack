package com.careertrack.dto;

import java.util.List;

public record DashboardResponse(
        long totalApplications,
        long interviews,
        long rejections,
        long messagesSent,
        long repliesReceived,
        long followUpsDueToday,
        long overdueFollowUps,
        List<FollowUpResponse> todayTasks,
        List<FollowUpResponse> overdueTasks
) {
}
