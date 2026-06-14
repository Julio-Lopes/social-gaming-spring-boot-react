package com.nexusplay.modules.game.client.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RawgTag(
        Long id,
        String name
) {
}