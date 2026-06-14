package com.nexusplay.modules.library.dto;

import java.util.List;

public record ProfileStatsResponse(
        long zerados,
        long jogando,
        long queroJogar,
        long abandonados,
        long favoritos,
        String favoriteGenre,
        Double averageRating,
        List<GenreCount> genreDistribution
) {
}