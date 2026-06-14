package com.nexusplay.modules.game.controller;

import com.nexusplay.modules.game.dto.GameDetailResponse;
import com.nexusplay.modules.game.dto.GameSummaryResponse;
import com.nexusplay.modules.game.dto.RecommendationResponse;
import com.nexusplay.modules.game.service.GameService;
import com.nexusplay.modules.game.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/games")
@RequiredArgsConstructor
public class GameController {

    private final GameService gameService;
    private final RecommendationService recommendationService;

    @GetMapping("/search")
    public ResponseEntity<List<GameSummaryResponse>> search(@RequestParam String query) {
        return ResponseEntity.ok(gameService.search(query));
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<RecommendationResponse>> recommendations(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "10") int limit
    ) {
        return ResponseEntity.ok(recommendationService.getRecommendations(userDetails.getUsername(), limit));
    }

    @GetMapping("/{rawgId}")
    public ResponseEntity<GameDetailResponse> getGame(@PathVariable Long rawgId) {
        return ResponseEntity.ok(gameService.getOrFetch(rawgId));
    }
}