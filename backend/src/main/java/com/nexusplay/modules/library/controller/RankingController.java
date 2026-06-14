package com.nexusplay.modules.library.controller;

import com.nexusplay.modules.library.dto.RankingResponse;
import com.nexusplay.modules.library.service.RankingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/rankings")
@RequiredArgsConstructor
public class RankingController {

    private final RankingService rankingService;

    @GetMapping
    public ResponseEntity<List<RankingResponse>> topPlayers(@RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(rankingService.getTopPlayers(limit));
    }
}