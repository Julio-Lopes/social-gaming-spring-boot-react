package com.nexusplay.modules.library.service;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.game.entity.Game;
import com.nexusplay.modules.game.service.GameService;
import com.nexusplay.modules.library.dto.GenreCount;
import com.nexusplay.modules.library.dto.ProfileStatsResponse;
import com.nexusplay.modules.library.dto.UpsertUserGameRequest;
import com.nexusplay.modules.library.dto.UserGameResponse;
import com.nexusplay.modules.library.entity.GameStatus;
import com.nexusplay.modules.library.entity.UserGame;
import com.nexusplay.modules.library.repository.UserGameRepository;
import com.nexusplay.modules.post.entity.ActivityType;
import com.nexusplay.modules.post.service.PostService;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LibraryService {

    private final UserRepository userRepository;
    private final UserGameRepository userGameRepository;
    private final GameService gameService;
    private final PostService postService;

    @Transactional
    public UserGameResponse upsert(String email, Long rawgId, UpsertUserGameRequest request) {
        User user = findUserByEmail(email);
        Game game = gameService.getOrFetchEntity(rawgId);

        Optional<UserGame> existing = userGameRepository.findByUserAndGame(user, game);
        boolean isNew = existing.isEmpty();

        UserGame userGame = existing.orElseGet(() -> UserGame.builder().user(user).game(game).build());

        GameStatus previousStatus = userGame.getStatus();
        boolean previousFavorite = userGame.isFavorite();
        Short previousRating = userGame.getRating();

        userGame.setStatus(request.status());
        userGame.setRating(request.rating());
        userGame.setReview(request.review());
        userGame.setCompletedAt(request.completedAt());

        if (request.favorite() != null) {
            userGame.setFavorite(request.favorite());
        }

        userGameRepository.save(userGame);

        generateActivityPosts(user, game, isNew, previousStatus, previousFavorite, previousRating, userGame);

        return UserGameResponse.from(userGame);
    }

    private void generateActivityPosts(
            User user,
            Game game,
            boolean isNew,
            GameStatus previousStatus,
            boolean previousFavorite,
            Short previousRating,
            UserGame current
    ) {
        if (current.getStatus() == GameStatus.JOGANDO && (isNew || previousStatus != GameStatus.JOGANDO)) {
            postService.createActivityPost(user, game, ActivityType.STARTED_PLAYING);
        }

        if (current.getStatus() == GameStatus.ZERADO && (isNew || previousStatus != GameStatus.ZERADO)) {
            postService.createActivityPost(user, game, ActivityType.COMPLETED);
        }

        if (current.isFavorite() && (isNew || !previousFavorite)) {
            postService.createActivityPost(user, game, ActivityType.ADDED_FAVORITE);
        }

        if (current.getRating() != null && (isNew || !current.getRating().equals(previousRating))) {
            postService.createActivityPost(user, game, ActivityType.RATED, current.getRating(), current.getReview());
        }
    }

    @Transactional(readOnly = true)
    public List<UserGameResponse> list(String email, GameStatus status) {
        User user = findUserByEmail(email);

        List<UserGame> userGames = status != null
                ? userGameRepository.findByUserAndStatus(user, status)
                : userGameRepository.findByUser(user);

        return userGames.stream().map(UserGameResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<UserGameResponse> listByUsername(String username, GameStatus status) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));

        List<UserGame> userGames = status != null
                ? userGameRepository.findByUserAndStatus(user, status)
                : userGameRepository.findByUser(user);

        return userGames.stream().map(UserGameResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public UserGameResponse get(String email, Long rawgId) {
        User user = findUserByEmail(email);
        Game game = gameService.getOrFetchEntity(rawgId);

        UserGame userGame = userGameRepository.findByUserAndGame(user, game)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Jogo não está na sua biblioteca"));

        return UserGameResponse.from(userGame);
    }

    @Transactional
    public void remove(String email, Long rawgId) {
        User user = findUserByEmail(email);
        Game game = gameService.getOrFetchEntity(rawgId);

        UserGame userGame = userGameRepository.findByUserAndGame(user, game)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Jogo não está na sua biblioteca"));

        userGameRepository.delete(userGame);
    }

    @Transactional(readOnly = true)
    public ProfileStatsResponse getStats(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));

        List<UserGame> userGames = userGameRepository.findByUser(user);

        long zerados = countByStatus(userGames, GameStatus.ZERADO);
        long jogando = countByStatus(userGames, GameStatus.JOGANDO);
        long queroJogar = countByStatus(userGames, GameStatus.QUERO_JOGAR);
        long abandonados = countByStatus(userGames, GameStatus.ABANDONADO);
        long favoritos = userGames.stream().filter(UserGame::isFavorite).count();

        List<GenreCount> genreDistribution = genreCounts(userGames);
        String favoriteGenre = genreDistribution.isEmpty() ? null : genreDistribution.get(0).genre();
        Double averageRating = averageRating(userGames);

        return new ProfileStatsResponse(
                zerados, jogando, queroJogar, abandonados, favoritos, favoriteGenre, averageRating, genreDistribution
        );
    }

    private long countByStatus(List<UserGame> userGames, GameStatus status) {
        return userGames.stream().filter(ug -> ug.getStatus() == status).count();
    }

    private Double averageRating(List<UserGame> userGames) {
        List<Short> ratings = userGames.stream()
                .map(UserGame::getRating)
                .filter(java.util.Objects::nonNull)
                .toList();

        if (ratings.isEmpty()) {
            return null;
        }

        double average = ratings.stream().mapToInt(Short::intValue).average().orElse(0);

        return Math.round(average * 10) / 10.0;
    }

    private List<GenreCount> genreCounts(List<UserGame> userGames) {
        Map<String, Long> genreCounts = new HashMap<>();

        for (UserGame userGame : userGames) {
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
                .limit(5)
                .map(entry -> new GenreCount(entry.getKey(), entry.getValue()))
                .toList();
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}