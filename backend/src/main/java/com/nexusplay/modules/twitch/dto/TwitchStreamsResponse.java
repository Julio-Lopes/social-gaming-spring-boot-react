package com.nexusplay.modules.twitch.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record TwitchStreamsResponse(
        List<TwitchStreamData> data
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record TwitchStreamData(
            String id,
            @JsonProperty("user_id") String userId,
            @JsonProperty("user_login") String userLogin,
            @JsonProperty("game_name") String gameName,
            String title,
            @JsonProperty("viewer_count") int viewerCount,
            @JsonProperty("started_at") String startedAt,
            @JsonProperty("thumbnail_url") String thumbnailUrl
    ) {
    }
}