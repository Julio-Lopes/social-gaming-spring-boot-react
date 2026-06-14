package com.nexusplay.modules.twitch.dto;

public record TwitchStatusResponse(
        boolean connected,
        String twitchLogin,
        LiveStatusResponse liveStatus
) {
    public record LiveStatusResponse(
            boolean live,
            String gameName,
            String title,
            int viewerCount,
            String startedAt,
            String thumbnailUrl
    ) {
    }
}