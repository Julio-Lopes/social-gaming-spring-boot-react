package com.nexusplay.modules.game.dto;

import com.nexusplay.modules.game.entity.Game;

import java.time.LocalDate;
import java.util.UUID;

public record GameDetailResponse(
        UUID id,
        Long rawgId,
        String title,
        String coverUrl,
        String genres,
        String tags,
        String developer,
        LocalDate releasedAt
) {
    public static GameDetailResponse from(Game game) {
        return new GameDetailResponse(
                game.getId(),
                game.getRawgId().longValue(),
                game.getTitle(),
                game.getCoverUrl(),
                game.getGenres(),
                game.getTags(),
                game.getDeveloper(),
                game.getReleasedAt()
        );
    }
}