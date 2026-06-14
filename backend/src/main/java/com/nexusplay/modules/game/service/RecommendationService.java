package com.nexusplay.modules.game.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.game.client.RawgClient;
import com.nexusplay.modules.game.client.dto.RawgGameSummary;
import com.nexusplay.modules.game.client.dto.RawgGenre;
import com.nexusplay.modules.game.client.dto.RawgSearchResponse;
import com.nexusplay.modules.game.dto.GameSummaryResponse;
import com.nexusplay.modules.game.dto.RecommendationResponse;
import com.nexusplay.modules.library.entity.GameStatus;
import com.nexusplay.modules.library.entity.UserGame;
import com.nexusplay.modules.library.repository.UserGameRepository;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RecommendationService {

    private static final Duration CACHE_TTL = Duration.ofMinutes(15);
    private static final int DISCOVER_POOL_SIZE = 60;
    private static final int TOP_GENRES = 3;
    private static final int SCORE_PER_GENRE_MATCH = 30;
    private static final int MAX_SCORE = 95;

    private final UserRepository userRepository;
    private final UserGameRepository userGameRepository;
    private final RawgClient rawgClient;
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    @Transactional(readOnly = true)
    public List<RecommendationResponse> getRecommendations(String email, int limit) {
        User user = findUserByEmail(email);

        String cacheKey = "recommendations:" + user.getId();
        List<RecommendationResponse> cached = readCache(cacheKey);

        if (cached != null) {
            return limit(cached, limit);
        }

        List<UserGame> library = userGameRepository.findByUser(user);

        Set<Long> ownedRawgIds = library.stream()
                .map(ug -> ug.getGame().getRawgId().longValue())
                .collect(Collectors.toSet());

        List<String> topGenres = topGenres(library, TOP_GENRES);

        List<RecommendationResponse> recommendations = topGenres.isEmpty()
                ? List.of()
                : buildRecommendations(topGenres, ownedRawgIds);

        writeCache(cacheKey, recommendations);

        return limit(recommendations, limit);
    }

    private List<RecommendationResponse> buildRecommendations(List<String> topGenres, Set<Long> ownedRawgIds) {
        RawgSearchResponse pool = rawgClient.discover(DISCOVER_POOL_SIZE);

        if (pool == null || pool.results() == null) {
            return List.of();
        }

        return pool.results().stream()
                .filter(game -> game.id() != null && !ownedRawgIds.contains(game.id()))
                .map(game -> score(game, topGenres))
                .filter(recommendation -> recommendation.matchScore() > 0)
                .sorted(Comparator.comparingInt(RecommendationResponse::matchScore).reversed())
                .toList();
    }

    private RecommendationResponse score(RawgGameSummary game, List<String> topGenres) {
        List<String> gameGenres = game.genres() == null
                ? List.of()
                : game.genres().stream().map(RawgGenre::name).toList();

        List<String> reasons = new ArrayList<>();
        int score = 0;

        for (String genre : topGenres) {
            boolean matches = gameGenres.stream().anyMatch(genreName -> genreName.equalsIgnoreCase(genre));

            if (matches) {
                score += SCORE_PER_GENRE_MATCH;
                reasons.add("Mesmo gênero: " + genre);
            }
        }

        return new RecommendationResponse(GameSummaryResponse.from(game), Math.min(score, MAX_SCORE), reasons);
    }

    private List<String> topGenres(List<UserGame> library, int n) {
        List<UserGame> signal = library.stream()
                .filter(this::isStrongSignal)
                .toList();

        if (signal.isEmpty()) {
            signal = library;
        }

        Map<String, Long> genreCounts = new HashMap<>();

        for (UserGame userGame : signal) {
            String genres = userGame.getGame().getGenres();

            if (genres == null || genres.isBlank()) {
                continue;
            }

            for (String genre : genres.split(",\\s*")) {
                genreCounts.merge(genre.trim(), 1L, Long::sum);
            }
        }

        return genreCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(n)
                .map(Map.Entry::getKey)
                .toList();
    }

    private boolean isStrongSignal(UserGame userGame) {
        return userGame.getStatus() == GameStatus.ZERADO
                || userGame.isFavorite()
                || (userGame.getRating() != null && userGame.getRating() >= 8);
    }

    private List<RecommendationResponse> limit(List<RecommendationResponse> recommendations, int limit) {
        return recommendations.size() > limit ? recommendations.subList(0, limit) : recommendations;
    }

    private List<RecommendationResponse> readCache(String key) {
        try {
            String json = redisTemplate.opsForValue().get(key);

            if (json == null) {
                return null;
            }

            return objectMapper.readValue(json, new TypeReference<List<RecommendationResponse>>() {
            });
        } catch (Exception ex) {
            log.warn("Falha ao ler cache de recomendações '{}': {}", key, ex.getMessage());
            return null;
        }
    }

    private void writeCache(String key, List<RecommendationResponse> value) {
        try {
            redisTemplate.opsForValue().set(key, objectMapper.writeValueAsString(value), CACHE_TTL);
        } catch (Exception ex) {
            log.warn("Falha ao escrever cache de recomendações '{}': {}", key, ex.getMessage());
        }
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}