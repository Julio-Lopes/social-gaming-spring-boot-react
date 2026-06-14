package com.nexusplay.modules.game.client;

import com.nexusplay.modules.game.client.dto.RawgGameDetail;
import com.nexusplay.modules.game.client.dto.RawgSearchResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
@RequiredArgsConstructor
public class RawgClient {

    private static final int DEFAULT_PAGE_SIZE = 20;

    private final RawgProperties rawgProperties;
    private RestClient restClient;

    private RestClient client() {
        if (restClient == null) {
            restClient = RestClient.builder()
                    .baseUrl(rawgProperties.getBaseUrl())
                    .build();
        }
        return restClient;
    }

    public RawgSearchResponse search(String query) {
        return client().get()
                .uri(uriBuilder -> uriBuilder.path("/games")
                        .queryParam("key", rawgProperties.getApiKey())
                        .queryParam("search", query)
                        .queryParam("page_size", DEFAULT_PAGE_SIZE)
                        .build())
                .retrieve()
                .body(RawgSearchResponse.class);
    }

    /**
     * Retorna uma "vitrine" de jogos populares/bem avaliados, usada como base
     * para o algoritmo de recomendações (que então pontua cada um pelos
     * gêneros favoritos do usuário).
     */
    public RawgSearchResponse discover(int pageSize) {
        return client().get()
                .uri(uriBuilder -> uriBuilder.path("/games")
                        .queryParam("key", rawgProperties.getApiKey())
                        .queryParam("ordering", "-rating")
                        .queryParam("page_size", pageSize)
                        .build())
                .retrieve()
                .body(RawgSearchResponse.class);
    }

    public RawgGameDetail getGameDetail(long rawgId) {
        return client().get()
                .uri(uriBuilder -> uriBuilder.path("/games/{id}")
                        .queryParam("key", rawgProperties.getApiKey())
                        .build(rawgId))
                .retrieve()
                .body(RawgGameDetail.class);
    }
}