package com.nexusplay.modules.community.service;

import com.nexusplay.common.dto.PageResponse;
import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.community.dto.ChatMessageResponse;
import com.nexusplay.modules.community.entity.ChatMessage;
import com.nexusplay.modules.community.entity.Community;
import com.nexusplay.modules.community.repository.ChatMessageRepository;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final UserRepository userRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final CommunityService communityService;

    @Transactional(readOnly = true)
    public PageResponse<ChatMessageResponse> getHistory(String slug, int page, int size) {
        Community community = communityService.findBySlug(slug);

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<ChatMessage> messages = chatMessageRepository.findByCommunityOrderByCreatedAtDesc(community, pageable);

        Page<ChatMessageResponse> mapped = messages.map(ChatMessageResponse::from);

        return PageResponse.from(mapped);
    }

    @Transactional
    public ChatMessageResponse saveMessage(String email, String slug, String content) {
        User user = findUserByEmail(email);
        Community community = communityService.findBySlug(slug);

        if (!communityService.isMember(email, slug)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Entre na comunidade para participar do chat");
        }

        ChatMessage message = ChatMessage.builder()
                .community(community)
                .user(user)
                .content(content.trim())
                .build();

        chatMessageRepository.save(message);

        return ChatMessageResponse.from(message);
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}