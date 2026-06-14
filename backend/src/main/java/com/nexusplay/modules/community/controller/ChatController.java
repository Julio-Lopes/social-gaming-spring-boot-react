package com.nexusplay.modules.community.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nexusplay.config.RedisConfig;
import com.nexusplay.modules.community.dto.ChatMessageResponse;
import com.nexusplay.modules.community.dto.SendChatMessageRequest;
import com.nexusplay.modules.community.service.ChatService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
@Slf4j
public class ChatController {

    private final ChatService chatService;
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/communities/{slug}/chat")
    public void sendMessage(
            @DestinationVariable String slug,
            @Payload SendChatMessageRequest request,
            Principal principal
    ) {
        try {
            ChatMessageResponse response = chatService.saveMessage(principal.getName(), slug, request.content());
            redisTemplate.convertAndSend(RedisConfig.CHAT_CHANNEL_PREFIX + slug, objectMapper.writeValueAsString(response));
        } catch (Exception ex) {
            log.warn("Falha ao enviar mensagem de chat na comunidade '{}': {}", slug, ex.getMessage());
            messagingTemplate.convertAndSendToUser(
                    principal.getName(),
                    "/queue/errors",
                    "Não foi possível enviar a mensagem: " + ex.getMessage()
            );
        }
    }
}