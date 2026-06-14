package com.nexusplay.modules.community.controller;

import com.nexusplay.common.dto.PageResponse;
import com.nexusplay.modules.community.dto.ChatMessageResponse;
import com.nexusplay.modules.community.dto.CommunityResponse;
import com.nexusplay.modules.community.service.ChatService;
import com.nexusplay.modules.community.service.CommunityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/communities")
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityService communityService;
    private final ChatService chatService;

    @GetMapping
    public ResponseEntity<List<CommunityResponse>> list(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(communityService.list(userDetails.getUsername()));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<CommunityResponse>> mine(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(communityService.listMine(userDetails.getUsername()));
    }

    @GetMapping("/{slug}")
    public ResponseEntity<CommunityResponse> get(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String slug
    ) {
        return ResponseEntity.ok(communityService.get(userDetails.getUsername(), slug));
    }

    @PostMapping("/{slug}/join")
    public ResponseEntity<Void> join(@AuthenticationPrincipal UserDetails userDetails, @PathVariable String slug) {
        communityService.join(userDetails.getUsername(), slug);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{slug}/join")
    public ResponseEntity<Void> leave(@AuthenticationPrincipal UserDetails userDetails, @PathVariable String slug) {
        communityService.leave(userDetails.getUsername(), slug);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{slug}/chat")
    public ResponseEntity<PageResponse<ChatMessageResponse>> chatHistory(
            @PathVariable String slug,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size
    ) {
        return ResponseEntity.ok(chatService.getHistory(slug, page, size));
    }
}