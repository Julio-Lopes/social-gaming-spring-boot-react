package com.nexusplay.modules.follower.dto;

import com.nexusplay.modules.user.entity.User;

public record FollowUserResponse(
        String username,
        String bio,
        String avatarUrl
) {
    public static FollowUserResponse from(User user) {
        return new FollowUserResponse(user.getUsername(), user.getBio(), user.getAvatarUrl());
    }
}