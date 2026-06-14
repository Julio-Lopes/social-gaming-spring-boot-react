package com.nexusplay.modules.game.dto;

import java.util.List;

public record RecommendationResponse(
        GameSummaryResponse game,
        int matchScore,
        List<String> reasons
) {
}