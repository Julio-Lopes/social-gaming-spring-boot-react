package com.nexusplay.modules.community.repository;

import com.nexusplay.modules.community.entity.ChatMessage;
import com.nexusplay.modules.community.entity.Community;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {

    Page<ChatMessage> findByCommunityOrderByCreatedAtDesc(Community community, Pageable pageable);
}