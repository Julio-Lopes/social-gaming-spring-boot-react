package com.nexusplay.modules.library.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nexusplay.modules.library.dto.RankingResponse;
import com.nexusplay.modules.library.repository.UserGameRepository;
import com.nexusplay.modules.post.dto.AuthorResponse;
import com.nexusplay.modules.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class RankingService {

    private static final Duration CACHE_TTL = Duration.ofMinutes(10);

    private final UserGameRepository userGameRepository;
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    @Transactional(readOnly = true)
    public List<RankingResponse> getTopPlayers(int limit) {
        String cacheKey = "rankings:top-completed:" + limit;

        List<RankingResponse> cached = readCache(cacheKey);

        if (cached != null) {
            return cached;
        }

        List<RankingResponse> ranking = userGameRepository.findTopByCompletedCount(PageRequest.of(0, limit)).stream()
                .map(row -> {
                    User user = (User) row[0];
                    long completedGames = (Long) row[1];
                    Double averageRating = userGameRepository.findAverageRatingByUser(user);

                    return new RankingResponse(AuthorResponse.from(user), completedGames, averageRating);
                })
                .toList();

        writeCache(cacheKey, ranking);

        return ranking;
    }

    private List<RankingResponse> readCache(String key) {
        try {
            String json = redisTemplate.opsForValue().get(key);

            if (json == null) {
                return null;
            }

            return objectMapper.readValue(json, new TypeReference<List<RankingResponse>>() {
            });
        } catch (Exception ex) {
            log.warn("Falha ao ler cache de ranking '{}': {}", key, ex.getMessage());
            return null;
        }
    }

    private void writeCache(String key, List<RankingResponse> value) {
        try {
            redisTemplate.opsForValue().set(key, objectMapper.writeValueAsString(value), CACHE_TTL);
        } catch (Exception ex) {
            log.warn("Falha ao escrever cache de ranking '{}': {}", key, ex.getMessage());
        }
    }
}