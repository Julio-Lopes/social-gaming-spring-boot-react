package com.nexusplay.realtime;

import com.nexusplay.config.RedisConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class ChatRedisSubscriber implements MessageListener {

    private final SimpMessagingTemplate messagingTemplate;

    @Override
    public void onMessage(Message message, byte[] pattern) {
        String channel = new String(message.getChannel());

        if (!channel.startsWith(RedisConfig.CHAT_CHANNEL_PREFIX)) {
            return;
        }

        String slug = channel.substring(RedisConfig.CHAT_CHANNEL_PREFIX.length());
        String payload = new String(message.getBody());

        log.debug("Repassando mensagem de chat da comunidade '{}' via STOMP", slug);

        messagingTemplate.convertAndSend("/topic/communities/" + slug + "/chat", payload);
    }
}