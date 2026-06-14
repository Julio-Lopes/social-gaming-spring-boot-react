package com.nexusplay.modules.post.dto;

import com.nexusplay.modules.user.entity.User;

public record AuthorResponse(
        String username,
        String avatarUrl
) {
    public static AuthorResponse from(User user) {
        return new AuthorResponse(user.getUsername(), user.getAvatarUrl());
    }
}