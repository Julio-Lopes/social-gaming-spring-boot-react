package com.nexusplay.modules.post.controller;

import com.nexusplay.common.dto.PageResponse;
import com.nexusplay.modules.post.dto.CommentRequest;
import com.nexusplay.modules.post.dto.CommentResponse;
import com.nexusplay.modules.post.dto.CreatePostRequest;
import com.nexusplay.modules.post.dto.PostResponse;
import com.nexusplay.modules.post.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @PostMapping
    public ResponseEntity<PostResponse> create(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody CreatePostRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(postService.createPost(userDetails.getUsername(), request));
    }

    @GetMapping("/feed")
    public ResponseEntity<PageResponse<PostResponse>> feed(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(postService.getFriendsFeed(userDetails.getUsername(), page, size));
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponse<PostResponse>> search(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(postService.search(userDetails.getUsername(), q, page, size));
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<PageResponse<PostResponse>> userPosts(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String username,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(postService.getUserPosts(userDetails.getUsername(), username, page, size));
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<Void> like(@AuthenticationPrincipal UserDetails userDetails, @PathVariable UUID id) {
        postService.like(userDetails.getUsername(), id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/like")
    public ResponseEntity<Void> unlike(@AuthenticationPrincipal UserDetails userDetails, @PathVariable UUID id) {
        postService.unlike(userDetails.getUsername(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentResponse> comment(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable UUID id,
            @Valid @RequestBody CommentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(postService.addComment(userDetails.getUsername(), id, request));
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<List<CommentResponse>> comments(@PathVariable UUID id) {
        return ResponseEntity.ok(postService.getComments(id));
    }
}