package com.nexusplay.modules.follower.controller;

import com.nexusplay.modules.follower.dto.FollowCountsResponse;
import com.nexusplay.modules.follower.dto.FollowUserResponse;
import com.nexusplay.modules.follower.service.FollowerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users/{username}")
@RequiredArgsConstructor
public class FollowerController {

    private final FollowerService followerService;

    @PostMapping("/follow")
    public ResponseEntity<Void> follow(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String username
    ) {
        followerService.follow(userDetails.getUsername(), username);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/follow")
    public ResponseEntity<Void> unfollow(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String username
    ) {
        followerService.unfollow(userDetails.getUsername(), username);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/followers")
    public ResponseEntity<List<FollowUserResponse>> getFollowers(@PathVariable String username) {
        return ResponseEntity.ok(followerService.getFollowers(username));
    }

    @GetMapping("/following")
    public ResponseEntity<List<FollowUserResponse>> getFollowing(@PathVariable String username) {
        return ResponseEntity.ok(followerService.getFollowing(username));
    }

    @GetMapping("/follow-counts")
    public ResponseEntity<FollowCountsResponse> getCounts(@PathVariable String username) {
        return ResponseEntity.ok(followerService.getCounts(username));
    }
}