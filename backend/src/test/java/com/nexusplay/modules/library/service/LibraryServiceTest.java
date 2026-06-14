package com.nexusplay.modules.library.service;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.game.entity.Game;
import com.nexusplay.modules.game.service.GameService;
import com.nexusplay.modules.library.dto.UpsertUserGameRequest;
import com.nexusplay.modules.library.entity.GameStatus;
import com.nexusplay.modules.library.entity.UserGame;
import com.nexusplay.modules.library.repository.UserGameRepository;
import com.nexusplay.modules.post.entity.ActivityType;
import com.nexusplay.modules.post.service.PostService;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("LibraryService")
class LibraryServiceTest {

    @Mock UserRepository userRepository;
    @Mock UserGameRepository userGameRepository;
    @Mock GameService gameService;
    @Mock PostService postService;

    @InjectMocks LibraryService libraryService;

    private User buildUser() {
        return User.builder().id(UUID.randomUUID()).email("u@test.com").username("user1").passwordHash("h").build();
    }

    private Game buildGame(String genres) {
        Game g = new Game();
        g.setId(UUID.randomUUID());
        g.setRawgId(1);
        g.setTitle("Hollow Knight");
        g.setGenres(genres);
        return g;
    }

    // ── upsert ─────────────────────────────────────────────────────
    @Nested
    @DisplayName("upsert()")
    class Upsert {

        @Test
        @DisplayName("deve criar novo UserGame e gerar atividade STARTED_PLAYING")
        void newGame_startsPlaying() {
            var user = buildUser();
            var game = buildGame("Action");
            var request = new UpsertUserGameRequest(GameStatus.JOGANDO, null, null, null, null);

            when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
            when(gameService.getOrFetchEntity(1L)).thenReturn(game);
            when(userGameRepository.findByUserAndGame(user, game)).thenReturn(Optional.empty());
            when(userGameRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            libraryService.upsert(user.getEmail(), 1L, request);

            verify(postService).createActivityPost(user, game, ActivityType.STARTED_PLAYING);
        }

        @Test
        @DisplayName("deve gerar atividade COMPLETED ao mudar status para ZERADO")
        void statusChange_completed() {
            var user = buildUser();
            var game = buildGame("RPG");
            var existing = UserGame.builder().user(user).game(game).status(GameStatus.JOGANDO).build();
            var request = new UpsertUserGameRequest(GameStatus.ZERADO, null, (short) 9, null, null);

            when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
            when(gameService.getOrFetchEntity(1L)).thenReturn(game);
            when(userGameRepository.findByUserAndGame(user, game)).thenReturn(Optional.of(existing));
            when(userGameRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            libraryService.upsert(user.getEmail(), 1L, request);

            verify(postService).createActivityPost(user, game, ActivityType.COMPLETED);
        }

        @Test
        @DisplayName("deve gerar atividade RATED quando nota muda")
        void ratingChange_generatesRatedActivity() {
            var user = buildUser();
            var game = buildGame("Adventure");
            var existing = UserGame.builder().user(user).game(game).status(GameStatus.ZERADO).rating((short) 7).build();
            var request = new UpsertUserGameRequest(GameStatus.ZERADO, null, (short) 9, "Incrível!", null);

            when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
            when(gameService.getOrFetchEntity(1L)).thenReturn(game);
            when(userGameRepository.findByUserAndGame(user, game)).thenReturn(Optional.of(existing));
            when(userGameRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            libraryService.upsert(user.getEmail(), 1L, request);

            verify(postService).createActivityPost(user, game, ActivityType.RATED, (short) 9, "Incrível!");
        }

        @Test
        @DisplayName("não deve gerar atividade quando nota não muda")
        void sameRating_noActivity() {
            var user = buildUser();
            var game = buildGame("Adventure");
            var existing = UserGame.builder().user(user).game(game).status(GameStatus.ZERADO).rating((short) 9).build();
            var request = new UpsertUserGameRequest(GameStatus.ZERADO, null, (short) 9, null, null);

            when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
            when(gameService.getOrFetchEntity(1L)).thenReturn(game);
            when(userGameRepository.findByUserAndGame(user, game)).thenReturn(Optional.of(existing));
            when(userGameRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            libraryService.upsert(user.getEmail(), 1L, request);

            verify(postService, never()).createActivityPost(eq(user), eq(game), eq(ActivityType.RATED), any(), any());
        }
    }

    // ── getStats ───────────────────────────────────────────────────
    @Nested
    @DisplayName("getStats()")
    class GetStats {

        @Test
        @DisplayName("deve contar corretamente zerados, jogando e favoritos")
        void countsCorrectly() {
            var user = buildUser();
            var game1 = buildGame("RPG");
            var game2 = buildGame("Action, RPG");
            var game3 = buildGame("RPG");

            var ug1 = UserGame.builder().user(user).game(game1).status(GameStatus.ZERADO).favorite(true).rating((short) 9).build();
            var ug2 = UserGame.builder().user(user).game(game2).status(GameStatus.ZERADO).favorite(false).rating((short) 8).build();
            var ug3 = UserGame.builder().user(user).game(game3).status(GameStatus.JOGANDO).favorite(false).build();

            when(userRepository.findByUsername(user.getUsername())).thenReturn(Optional.of(user));
            when(userGameRepository.findByUser(user)).thenReturn(List.of(ug1, ug2, ug3));

            var stats = libraryService.getStats(user.getUsername());

            assertThat(stats.zerados()).isEqualTo(2);
            assertThat(stats.jogando()).isEqualTo(1);
            assertThat(stats.favoritos()).isEqualTo(1);
            assertThat(stats.favoriteGenre()).isEqualTo("RPG");
            assertThat(stats.averageRating()).isEqualTo(8.5);
        }

        @Test
        @DisplayName("deve lançar NOT_FOUND para usuário inexistente")
        void userNotFound() {
            when(userRepository.findByUsername("ghost")).thenReturn(Optional.empty());

            assertThatThrownBy(() -> libraryService.getStats("ghost"))
                    .isInstanceOf(ApiException.class)
                    .extracting(e -> ((ApiException) e).getStatus())
                    .isEqualTo(HttpStatus.NOT_FOUND);
        }
    }
}