package com.careertrack.dto;

public record AuthResponse(
        String token,
        UserSummaryDto user
) {
}
