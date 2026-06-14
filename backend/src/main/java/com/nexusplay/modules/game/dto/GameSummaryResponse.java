package com.nexusplay.modules.game.dto;

import com.nexusplay.modules.game.client.dto.RawgGameSummary;
import com.nexusplay.modules.game.client.dto.RawgGenre;
import com.nexusplay.modules.game.entity.Game;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

public record GameSummaryResponse(
        Long rawgId,
        String title,
        String coverUrl,
        String genres,
        LocalDate releasedAt
) {
    public static GameSummaryResponse from(RawgGameSummary game) {
        return new GameSummaryResponse(
                game.id(),
                game.name(),
                game.backgroundImage(),
                joinGenres(game.genres()),
                parseDate(game.released())
        );
    }

    public static GameSummaryResponse fromEntity(Game game) {
        return new GameSummaryResponse(
                game.getRawgId().longValue(),
                game.getTitle(),
                game.getCoverUrl(),
                game.getGenres(),
                game.getReleasedAt()
        );
    }

    private static String joinGenres(List<RawgGenre> genres) {
        if (genres == null || genres.isEmpty()) {
            return null;
        }
        return genres.stream().map(RawgGenre::name).collect(Collectors.joining(", "));
    }

    private static LocalDate parseDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return LocalDate.parse(value);
        } catch (Exception e) {
            return null;
        }
    }
}