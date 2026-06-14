package com.nexusplay.modules.game.client.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RawgDeveloper(
        String name
) {
}