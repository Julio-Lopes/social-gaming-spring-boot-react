package com.nexusplay.modules.post.dto;

import com.nexusplay.modules.game.dto.GameSummaryResponse;
import com.nexusplay.modules.post.entity.Post;
import com.nexusplay.modules.post.entity.PostType;

import java.time.OffsetDateTime;
import java.util.UUID;

public record PostResponse(
        UUID id,
        AuthorResponse author,
        PostType type,
        String activityType,
        String content,
        String imageUrl,
        Short rating,
        String review,
        GameSummaryResponse game,
        long likesCount,
        long commentsCount,
        boolean likedByMe,
        OffsetDateTime createdAt
) {
    public static PostResponse from(Post post, long likesCount, long commentsCount, boolean likedByMe) {
        GameSummaryResponse game = post.getGame() != null ? GameSummaryResponse.fromEntity(post.getGame()) : null;

        return new PostResponse(
                post.getId(),
                AuthorResponse.from(post.getUser()),
                post.getType(),
                post.getActivityType(),
                post.getContent(),
                post.getImageUrl(),
                post.getRating(),
                post.getReview(),
                game,
                likesCount,
                commentsCount,
                likedByMe,
                post.getCreatedAt()
        );
    }
}