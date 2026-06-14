package com.nexusplay.modules.twitch;

import com.nexusplay.modules.twitch.dto.TwitchStreamsResponse;
import com.nexusplay.modules.twitch.dto.TwitchTokenResponse;
import com.nexusplay.modules.twitch.dto.TwitchUsersResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;

@Component
@RequiredArgsConstructor
public class TwitchClient {

    private final TwitchProperties properties;
    
    public TwitchTokenResponse exchangeCode(String code) {
        return RestClient.create().post()
                .uri(properties.getTokenUrl())
                .body(buildTokenParams(code))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .retrieve()
                .body(TwitchTokenResponse.class);
    }

    public TwitchUsersResponse.TwitchUserData getAuthenticatedUser(String accessToken) {
        TwitchUsersResponse response = RestClient.create().get()
                .uri(properties.getApiUrl() + "/users")
                .header("Authorization", "Bearer " + accessToken)
                .header("Client-Id", properties.getClientId())
                .retrieve()
                .body(TwitchUsersResponse.class);

        if (response == null || response.data() == null || response.data().isEmpty()) {
            return null;
        }

        return response.data().get(0);
    }

    public TwitchStreamsResponse.TwitchStreamData getLiveStream(String twitchUserId, String appAccessToken) {
        TwitchStreamsResponse response = RestClient.create().get()
                .uri(uriBuilder -> uriBuilder
                        .scheme("https")
                        .host("api.twitch.tv")
                        .path("/helix/streams")
                        .queryParam("user_id", twitchUserId)
                        .build())
                .header("Authorization", "Bearer " + appAccessToken)
                .header("Client-Id", properties.getClientId())
                .retrieve()
                .body(TwitchStreamsResponse.class);

        if (response == null || response.data() == null || response.data().isEmpty()) {
            return null;
        }

        return response.data().get(0);
    }

    /**
     * Obtém um App Access Token via Client Credentials (sem usuário),
     * usado para consultas públicas como status de stream.
     */
    public String getAppAccessToken() {
        String body = "client_id=" + properties.getClientId()
                + "&client_secret=" + properties.getClientSecret()
                + "&grant_type=client_credentials";

        TwitchTokenResponse response = RestClient.create().post()
                .uri(properties.getTokenUrl())
                .body(body)
                .header("Content-Type", "application/x-www-form-urlencoded")
                .retrieve()
                .body(TwitchTokenResponse.class);

        return response != null ? response.accessToken() : null;
    }

    private String buildTokenParams(String code) {
        return "client_id=" + properties.getClientId()
                + "&client_secret=" + properties.getClientSecret()
                + "&code=" + code
                + "&grant_type=authorization_code"
                + "&redirect_uri=" + properties.getRedirectUri();
    }

    public String buildAuthorizationUrl(String state) {
        return properties.getAuthUrl()
                + "?client_id=" + properties.getClientId()
                + "&redirect_uri=" + properties.getRedirectUri()
                + "&response_type=code"
                + "&scope=user:read:email"
                + "&state=" + state;
    }
}