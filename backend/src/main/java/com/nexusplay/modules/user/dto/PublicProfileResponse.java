package com.nexusplay.modules.user.dto;

import com.nexusplay.modules.user.entity.User;

import java.time.OffsetDateTime;

public record PublicProfileResponse(
        String username,
        String bio,
        String avatarUrl,
        OffsetDateTime createdAt
) {
    public static PublicProfileResponse from(User user) {
        return new PublicProfileResponse(
                user.getUsername(),
                user.getBio(),
                user.getAvatarUrl(),
                user.getCreatedAt()
        );
    }
}