package com.nexusplay.modules.post.dto;

import com.nexusplay.modules.post.entity.Comment;

import java.time.OffsetDateTime;
import java.util.UUID;

public record CommentResponse(
        UUID id,
        AuthorResponse author,
        String content,
        OffsetDateTime createdAt
) {
    public static CommentResponse from(Comment comment) {
        return new CommentResponse(
                comment.getId(),
                AuthorResponse.from(comment.getUser()),
                comment.getContent(),
                comment.getCreatedAt()
        );
    }
}