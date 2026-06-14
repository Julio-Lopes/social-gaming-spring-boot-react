package com.nexusplay.modules.game.client.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RawgGameSummary(
        Long id,
        String name,

        @JsonProperty("background_image")
        String backgroundImage,

        String released,
        List<RawgGenre> genres
) {
}