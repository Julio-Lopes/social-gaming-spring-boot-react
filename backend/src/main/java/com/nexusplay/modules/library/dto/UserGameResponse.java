package com.nexusplay.modules.library.dto;

import com.nexusplay.modules.game.dto.GameSummaryResponse;
import com.nexusplay.modules.library.entity.GameStatus;
import com.nexusplay.modules.library.entity.UserGame;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record UserGameResponse(
        UUID id,
        GameSummaryResponse game,
        GameStatus status,
        boolean favorite,
        Short rating,
        String review,
        LocalDate completedAt,
        OffsetDateTime updatedAt
) {
    public static UserGameResponse from(UserGame userGame) {
        return new UserGameResponse(
                userGame.getId(),
                GameSummaryResponse.fromEntity(userGame.getGame()),
                userGame.getStatus(),
                userGame.isFavorite(),
                userGame.getRating(),
                userGame.getReview(),
                userGame.getCompletedAt(),
                userGame.getUpdatedAt()
        );
    }
}