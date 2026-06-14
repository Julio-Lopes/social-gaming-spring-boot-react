package com.nexusplay.modules.game.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nexusplay.modules.game.client.RawgClient;
import com.nexusplay.modules.game.client.dto.RawgGameSummary;
import com.nexusplay.modules.game.client.dto.RawgGenre;
import com.nexusplay.modules.game.client.dto.RawgSearchResponse;
import com.nexusplay.modules.library.entity.GameStatus;
import com.nexusplay.modules.library.entity.UserGame;
import com.nexusplay.modules.library.repository.UserGameRepository;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("RecommendationService")
class RecommendationServiceTest {

    @Mock UserRepository userRepository;
    @Mock UserGameRepository userGameRepository;
    @Mock RawgClient rawgClient;
    @Mock StringRedisTemplate redisTemplate;
    @Mock ValueOperations<String, String> valueOps;
    @org.mockito.Spy
    ObjectMapper objectMapper = new ObjectMapper()
            .registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule())
            .disable(com.fasterxml.jackson.databind.SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

    @InjectMocks RecommendationService recommendationService;

    private User buildUser() {
        return User.builder().id(UUID.randomUUID()).email("u@test.com").username("user1").passwordHash("h").build();
    }

    private com.nexusplay.modules.game.entity.Game buildGame(String genres) {
        var g = new com.nexusplay.modules.game.entity.Game();
        g.setId(UUID.randomUUID());
        g.setRawgId(999);
        g.setTitle("Hades");
        g.setGenres(genres);
        return g;
    }

    private RawgGameSummary rawgGame(Long id, String title, List<String> genres) {
        List<RawgGenre> rawgGenres = genres.stream().map(n -> new RawgGenre((long) n.hashCode(), n)).toList();
        return new RawgGameSummary(id, title, null, null, rawgGenres);
    }

    // ── getRecommendations ─────────────────────────────────────────
    @Nested
    @DisplayName("getRecommendations()")
    class GetRecommendations {

        @Test
        @DisplayName("deve retornar recomendações pontuadas por gênero")
        void scoredByGenre() throws Exception {
            var user = buildUser();
            var game = buildGame("RPG, Action");
            var userGame = UserGame.builder().user(user).game(game).status(GameStatus.ZERADO).favorite(true).build();

            when(redisTemplate.opsForValue()).thenReturn(valueOps);
            when(valueOps.get(anyString())).thenReturn(null); // sem cache

            when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
            when(userGameRepository.findByUser(user)).thenReturn(List.of(userGame));

            var pool = new RawgSearchResponse(List.of(
                    rawgGame(100L, "Dark Souls", List.of("RPG", "Action")),
                    rawgGame(101L, "FIFA 24",    List.of("Sports"))
            ));
            when(rawgClient.discover(anyInt())).thenReturn(pool);
            doNothing().when(valueOps).set(anyString(), anyString(), any());

            var result = recommendationService.getRecommendations(user.getEmail(), 10);

            assertThat(result).hasSize(1);
            assertThat(result.get(0).game().title()).isEqualTo("Dark Souls");
            assertThat(result.get(0).matchScore()).isGreaterThan(0);
            assertThat(result.get(0).reasons()).isNotEmpty();
        }

        @Test
        @DisplayName("deve excluir da lista jogos que o usuário já possui")
        void excludesOwnedGames() {
            var user = buildUser();
            var game = buildGame("RPG");
            game.setRawgId(100);
            var userGame = UserGame.builder().user(user).game(game).status(GameStatus.ZERADO).build();

            when(redisTemplate.opsForValue()).thenReturn(valueOps);
            when(valueOps.get(anyString())).thenReturn(null);
            when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
            when(userGameRepository.findByUser(user)).thenReturn(List.of(userGame));

            var pool = new RawgSearchResponse(List.of(
                    rawgGame(100L, "Jogo Já Possuído", List.of("RPG"))
            ));
            when(rawgClient.discover(anyInt())).thenReturn(pool);
            doNothing().when(valueOps).set(anyString(), anyString(), any());

            var result = recommendationService.getRecommendations(user.getEmail(), 10);

            assertThat(result).isEmpty();
        }

        @Test
        @DisplayName("deve usar cache Redis quando disponível")
        void usesRedisCache() throws Exception {
            var user = buildUser();
            var cachedJson = objectMapper.writeValueAsString(List.of());

            when(redisTemplate.opsForValue()).thenReturn(valueOps);
            when(valueOps.get(anyString())).thenReturn(cachedJson);
            when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));

            recommendationService.getRecommendations(user.getEmail(), 10);

            verify(rawgClient, never()).discover(anyInt());
        }

        @Test
        @DisplayName("deve retornar lista vazia quando biblioteca vazia")
        void emptyLibrary_noRecommendations() {
            var user = buildUser();

            when(redisTemplate.opsForValue()).thenReturn(valueOps);
            when(valueOps.get(anyString())).thenReturn(null);
            when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
            when(userGameRepository.findByUser(user)).thenReturn(List.of());
            doNothing().when(valueOps).set(anyString(), anyString(), any());

            var result = recommendationService.getRecommendations(user.getEmail(), 10);

            assertThat(result).isEmpty();
            verify(rawgClient, never()).discover(anyInt());
        }
    }
}