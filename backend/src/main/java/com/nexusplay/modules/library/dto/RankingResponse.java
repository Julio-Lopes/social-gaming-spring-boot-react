package com.nexusplay.modules.library.dto;

import com.nexusplay.modules.post.dto.AuthorResponse;

public record RankingResponse(
        AuthorResponse user,
        long completedGames,
        Double averageRating
) {
}