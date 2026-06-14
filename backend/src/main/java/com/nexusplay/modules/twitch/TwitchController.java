package com.nexusplay.modules.twitch;

import com.nexusplay.modules.twitch.dto.TwitchStatusResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/twitch")
@RequiredArgsConstructor
public class TwitchController {

    private final TwitchService twitchService;
    private final TwitchClient twitchClient;
    private final TwitchProperties properties;

    @GetMapping("/auth-url")
    public ResponseEntity<String> authUrl(@AuthenticationPrincipal UserDetails userDetails) {
        String state = userDetails.getUsername();
        return ResponseEntity.ok(twitchClient.buildAuthorizationUrl(state));
    }

    @GetMapping("/callback")
    public ResponseEntity<Void> callback(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam String code
    ) {
        twitchService.handleCallback(userDetails.getUsername(), code);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/status")
    public ResponseEntity<TwitchStatusResponse> status(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(twitchService.getStatus(userDetails.getUsername()));
    }

    @DeleteMapping
    public ResponseEntity<Void> disconnect(@AuthenticationPrincipal UserDetails userDetails) {
        twitchService.disconnect(userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}