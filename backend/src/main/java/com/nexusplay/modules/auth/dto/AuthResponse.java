package com.nexusplay.modules.auth.dto;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long expiresIn
) {
    public static AuthResponse of(String accessToken, String refreshToken, long expiresInMillis) {
        return new AuthResponse(accessToken, refreshToken, "Bearer", expiresInMillis / 1000);
    }
}