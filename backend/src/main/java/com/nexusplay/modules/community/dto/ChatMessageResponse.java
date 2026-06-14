package com.nexusplay.modules.community.dto;

import com.nexusplay.modules.community.entity.ChatMessage;
import com.nexusplay.modules.post.dto.AuthorResponse;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ChatMessageResponse(
        UUID id,
        UUID communityId,
        AuthorResponse author,
        String content,
        OffsetDateTime createdAt
) {
    public static ChatMessageResponse from(ChatMessage message) {
        return new ChatMessageResponse(
                message.getId(),
                message.getCommunity().getId(),
                AuthorResponse.from(message.getUser()),
                message.getContent(),
                message.getCreatedAt()
        );
    }
}