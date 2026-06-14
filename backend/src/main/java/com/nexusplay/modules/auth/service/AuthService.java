package com.nexusplay.modules.auth.service;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.auth.dto.AuthResponse;
import com.nexusplay.modules.auth.dto.ForgotPasswordRequest;
import com.nexusplay.modules.auth.dto.LoginRequest;
import com.nexusplay.modules.auth.dto.RefreshRequest;
import com.nexusplay.modules.auth.dto.RegisterRequest;
import com.nexusplay.modules.auth.dto.ResetPasswordRequest;
import com.nexusplay.modules.auth.entity.PasswordResetToken;
import com.nexusplay.modules.auth.entity.RefreshToken;
import com.nexusplay.modules.auth.repository.PasswordResetTokenRepository;
import com.nexusplay.modules.auth.repository.RefreshTokenRepository;
import com.nexusplay.modules.notification.email.EmailService;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import com.nexusplay.security.jwt.JwtService;
import com.nexusplay.security.userdetails.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailService emailService;

    @Value("${app.password-reset.expiration-minutes}")
    private int passwordResetExpirationMinutes;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "E-mail já está em uso");
        }

        if (userRepository.existsByUsername(request.username())) {
            throw new ApiException(HttpStatus.CONFLICT, "Nome de usuário já está em uso");
        }

        User user = User.builder()
                .username(request.username())
                .email(request.email())
                .passwordHash(passwordEncoder.encode(request.password()))
                .build();

        userRepository.save(user);

        emailService.sendWelcomeEmail(user);

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas"));

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse refreshToken(RefreshRequest request) {
        RefreshToken storedToken = refreshTokenRepository.findByToken(request.refreshToken())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token inválido"));

        if (storedToken.isRevoked() || storedToken.isExpired()) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token inválido ou expirado");
        }

        User user = storedToken.getUser();
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());

        if (!jwtService.isTokenValid(request.refreshToken(), userDetails)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token inválido ou expirado");
        }

        // Rotação: revoga o token usado antes de emitir um novo par
        storedToken.setRevoked(true);
        refreshTokenRepository.save(storedToken);

        return buildAuthResponse(user);
    }

    @Transactional
    public void logout(String refreshToken) {
        refreshTokenRepository.findByToken(refreshToken)
                .ifPresent(token -> {
                    token.setRevoked(true);
                    refreshTokenRepository.save(token);
                });
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        userRepository.findByEmail(request.email()).ifPresent(user -> {
            String token = UUID.randomUUID().toString();

            PasswordResetToken resetToken = PasswordResetToken.builder()
                    .user(user)
                    .token(token)
                    .expiresAt(OffsetDateTime.now().plusMinutes(passwordResetExpirationMinutes))
                    .build();

            passwordResetTokenRepository.save(resetToken);

            emailService.sendPasswordResetEmail(user, token, passwordResetExpirationMinutes);
        });
        // Não revelamos se o e-mail existe ou não, para evitar enumeração de contas.
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(request.token())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Token inválido"));

        if (resetToken.isUsed() || resetToken.isExpired()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Token inválido ou expirado");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);

        // Revoga todos os refresh tokens ativos: força novo login em todos os dispositivos
        refreshTokenRepository.revokeAllByUser(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());

        String accessToken = jwtService.generateAccessToken(userDetails);
        String refreshToken = jwtService.generateRefreshToken(userDetails);

        persistRefreshToken(user, refreshToken);

        return AuthResponse.of(accessToken, refreshToken, jwtService.getAccessTokenExpiration());
    }

    private void persistRefreshToken(User user, String refreshToken) {
        RefreshToken entity = RefreshToken.builder()
                .user(user)
                .token(refreshToken)
                .expiresAt(OffsetDateTime.now().plus(Duration.ofMillis(jwtService.getRefreshTokenExpiration())))
                .build();

        refreshTokenRepository.save(entity);
    }
}