package com.nexusplay.modules.library.controller;

import com.nexusplay.modules.library.dto.UpsertUserGameRequest;
import com.nexusplay.modules.library.dto.UserGameResponse;
import com.nexusplay.modules.library.entity.GameStatus;
import com.nexusplay.modules.library.service.LibraryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/library/games")
@RequiredArgsConstructor
public class LibraryController {

    private final LibraryService libraryService;

    @PutMapping("/{rawgId}")
    public ResponseEntity<UserGameResponse> upsert(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long rawgId,
            @Valid @RequestBody UpsertUserGameRequest request
    ) {
        return ResponseEntity.ok(libraryService.upsert(userDetails.getUsername(), rawgId, request));
    }

    @GetMapping
    public ResponseEntity<List<UserGameResponse>> list(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) GameStatus status
    ) {
        return ResponseEntity.ok(libraryService.list(userDetails.getUsername(), status));
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<List<UserGameResponse>> listByUsername(
            @PathVariable String username,
            @RequestParam(required = false) GameStatus status
    ) {
        return ResponseEntity.ok(libraryService.listByUsername(username, status));
    }

    @GetMapping("/{rawgId}")
    public ResponseEntity<UserGameResponse> get(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long rawgId
    ) {
        return ResponseEntity.ok(libraryService.get(userDetails.getUsername(), rawgId));
    }

    @DeleteMapping("/{rawgId}")
    public ResponseEntity<Void> remove(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long rawgId
    ) {
        libraryService.remove(userDetails.getUsername(), rawgId);
        return ResponseEntity.noContent().build();
    }
}