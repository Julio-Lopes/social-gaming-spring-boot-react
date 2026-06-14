package com.nexusplay.modules.game.client.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RawgGenre(
        Long id,
        String name
) {
}