package com.nexusplay.modules.twitch;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.twitch.dto.TwitchStatusResponse;
import com.nexusplay.modules.twitch.dto.TwitchStreamsResponse;
import com.nexusplay.modules.twitch.dto.TwitchTokenResponse;
import com.nexusplay.modules.twitch.dto.TwitchUsersResponse;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;

@Service
@RequiredArgsConstructor
@Slf4j
public class TwitchService {

    private static final Duration STREAM_CACHE_TTL = Duration.ofSeconds(60);

    private final UserRepository userRepository;
    private final TwitchClient twitchClient;
    private final StringRedisTemplate redisTemplate;

    /**
     * Processa o callback OAuth, troca o code pelo token e vincula a conta Twitch
     * ao usuário NexusPlay.
     */
    @Transactional
    public void handleCallback(String email, String code) {
        User user = findUserByEmail(email);

        TwitchTokenResponse tokenResponse = twitchClient.exchangeCode(code);

        if (tokenResponse == null || tokenResponse.accessToken() == null) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Falha ao obter token da Twitch");
        }

        TwitchUsersResponse.TwitchUserData twitchUser = twitchClient.getAuthenticatedUser(tokenResponse.accessToken());

        if (twitchUser == null) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Não foi possível obter dados do usuário Twitch");
        }

        user.setTwitchId(twitchUser.id());
        user.setTwitchLogin(twitchUser.login());
        user.setTwitchAccessToken(tokenResponse.accessToken());
        user.setTwitchRefreshToken(tokenResponse.refreshToken());

        userRepository.save(user);

        log.info("Conta Twitch '{}' vinculada ao usuário '{}'", twitchUser.login(), user.getUsername());
    }

    /**
     * Retorna o status de conexão Twitch do usuário e, se conectado, o status
     * de stream ao vivo (cacheado 60s no Redis).
     */
    @Transactional(readOnly = true)
    public TwitchStatusResponse getStatus(String email) {
        User user = findUserByEmail(email);

        if (user.getTwitchId() == null) {
            return new TwitchStatusResponse(false, null, null);
        }

        TwitchStatusResponse.LiveStatusResponse liveStatus = getLiveStatus(user.getTwitchId());

        return new TwitchStatusResponse(true, user.getTwitchLogin(), liveStatus);
    }

    /**
     * Remove o vínculo Twitch do usuário.
     */
    @Transactional
    public void disconnect(String email) {
        User user = findUserByEmail(email);

        user.setTwitchId(null);
        user.setTwitchLogin(null);
        user.setTwitchAccessToken(null);
        user.setTwitchRefreshToken(null);

        userRepository.save(user);
    }

    /**
     * Verifica se um usuário Twitch (por twitchId) está ao vivo agora.
     * Resultado cacheado no Redis por 60 segundos.
     */
    public TwitchStatusResponse.LiveStatusResponse getLiveStatus(String twitchId) {
        String cacheKey = "twitch:live:" + twitchId;
        String cached = redisTemplate.opsForValue().get(cacheKey);

        if (cached != null) {
            boolean live = "true".equals(cached);
            return new TwitchStatusResponse.LiveStatusResponse(live, null, null, 0, null, null);
        }

        try {
            String appToken = twitchClient.getAppAccessToken();

            if (appToken == null) {
                return new TwitchStatusResponse.LiveStatusResponse(false, null, null, 0, null, null);
            }

            TwitchStreamsResponse.TwitchStreamData stream = twitchClient.getLiveStream(twitchId, appToken);

            if (stream == null) {
                redisTemplate.opsForValue().set(cacheKey, "false", STREAM_CACHE_TTL);
                return new TwitchStatusResponse.LiveStatusResponse(false, null, null, 0, null, null);
            }

            redisTemplate.opsForValue().set(cacheKey, "true", STREAM_CACHE_TTL);

            return new TwitchStatusResponse.LiveStatusResponse(
                    true,
                    stream.gameName(),
                    stream.title(),
                    stream.viewerCount(),
                    stream.startedAt(),
                    stream.thumbnailUrl()
            );
        } catch (Exception ex) {
            log.warn("Falha ao verificar status de stream para twitchId '{}': {}", twitchId, ex.getMessage());
            return new TwitchStatusResponse.LiveStatusResponse(false, null, null, 0, null, null);
        }
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}