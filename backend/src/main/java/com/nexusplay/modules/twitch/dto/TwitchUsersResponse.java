package com.nexusplay.modules.twitch.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record TwitchUsersResponse(
        List<TwitchUserData> data
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record TwitchUserData(
            String id,
            String login,
            @JsonProperty("display_name") String displayName,
            @JsonProperty("profile_image_url") String profileImageUrl
    ) {
    }
}