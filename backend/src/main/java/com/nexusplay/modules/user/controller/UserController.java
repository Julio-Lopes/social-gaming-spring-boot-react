package com.nexusplay.modules.user.controller;

import com.nexusplay.modules.library.dto.ProfileStatsResponse;
import com.nexusplay.modules.library.service.LibraryService;
import com.nexusplay.modules.user.dto.PublicProfileResponse;
import com.nexusplay.modules.user.dto.UpdateProfileRequest;
import com.nexusplay.modules.user.dto.UserProfileResponse;
import com.nexusplay.modules.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final LibraryService libraryService;

    @GetMapping("/search")
    public ResponseEntity<List<PublicProfileResponse>> search(@RequestParam String q) {
        return ResponseEntity.ok(userService.search(q));
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getCurrentUser(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(userService.getCurrentUser(userDetails.getUsername()));
    }

    @PatchMapping("/me")
    public ResponseEntity<UserProfileResponse> updateCurrentUser(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(userService.updateProfile(userDetails.getUsername(), request));
    }

    @GetMapping("/{username}")
    public ResponseEntity<PublicProfileResponse> getPublicProfile(@PathVariable String username) {
        return ResponseEntity.ok(userService.getPublicProfile(username));
    }

    @GetMapping("/{username}/stats")
    public ResponseEntity<ProfileStatsResponse> getStats(@PathVariable String username) {
        return ResponseEntity.ok(libraryService.getStats(username));
    }
}