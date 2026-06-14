package com.nexusplay.modules.game.service;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.game.client.RawgClient;
import com.nexusplay.modules.game.client.dto.RawgDeveloper;
import com.nexusplay.modules.game.client.dto.RawgGameDetail;
import com.nexusplay.modules.game.client.dto.RawgGenre;
import com.nexusplay.modules.game.client.dto.RawgTag;
import com.nexusplay.modules.game.dto.GameDetailResponse;
import com.nexusplay.modules.game.dto.GameSummaryResponse;
import com.nexusplay.modules.game.entity.Game;
import com.nexusplay.modules.game.repository.GameRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GameService {

    private final GameRepository gameRepository;
    private final RawgClient rawgClient;

    public List<GameSummaryResponse> search(String query) {
        var response = rawgClient.search(query);

        if (response == null || response.results() == null) {
            return List.of();
        }

        return response.results().stream()
                .map(GameSummaryResponse::from)
                .toList();
    }

    @Transactional
    public GameDetailResponse getOrFetch(Long rawgId) {
        return GameDetailResponse.from(getOrFetchEntity(rawgId));
    }

    @Transactional
    public Game getOrFetchEntity(Long rawgId) {
        return gameRepository.findByRawgId(rawgId.intValue())
                .orElseGet(() -> fetchAndCache(rawgId));
    }

    private Game fetchAndCache(Long rawgId) {
        RawgGameDetail detail = rawgClient.getGameDetail(rawgId);

        if (detail == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Jogo não encontrado");
        }

        Game game = Game.builder()
                .rawgId(rawgId.intValue())
                .title(detail.name())
                .coverUrl(detail.backgroundImage())
                .genres(joinNames(detail.genres(), RawgGenre::name))
                .tags(joinNames(detail.tags(), RawgTag::name))
                .developer(joinNames(detail.developers(), RawgDeveloper::name))
                .releasedAt(parseDate(detail.released()))
                .build();

        gameRepository.save(game);

        return game;
    }

    private <T> String joinNames(List<T> items, Function<T, String> nameExtractor) {
        if (items == null || items.isEmpty()) {
            return null;
        }
        return items.stream().map(nameExtractor).collect(Collectors.joining(", "));
    }

    private LocalDate parseDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return LocalDate.parse(value);
        } catch (Exception e) {
            return null;
        }
    }
}