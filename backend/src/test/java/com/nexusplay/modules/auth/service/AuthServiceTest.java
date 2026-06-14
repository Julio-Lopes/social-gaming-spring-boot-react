package com.nexusplay.modules.auth.service;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.auth.dto.LoginRequest;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuthService")
class AuthServiceTest {

    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock JwtService jwtService;
    @Mock AuthenticationManager authenticationManager;
    @Mock CustomUserDetailsService userDetailsService;
    @Mock RefreshTokenRepository refreshTokenRepository;
    @Mock PasswordResetTokenRepository passwordResetTokenRepository;
    @Mock EmailService emailService;

    @InjectMocks AuthService authService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authService, "passwordResetExpirationMinutes", 30);
    }

    // ── Helpers ────────────────────────────────────────────────────
    private User buildUser() {
        return User.builder()
                .id(UUID.randomUUID())
                .username("julio1")
                .email("julio@test.com")
                .passwordHash("hash")
                .build();
    }

    private UserDetails buildUserDetails(User user) {
        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPasswordHash())
                .roles("USER")
                .build();
    }

    // ── register ───────────────────────────────────────────────────
    @Nested
    @DisplayName("register()")
    class Register {

        @Test
        @DisplayName("deve criar usuário e retornar tokens quando dados válidos")
        void success() {
            var request = new RegisterRequest("julio1", "julio@test.com", "senha123");
            var user = buildUser();
            var userDetails = buildUserDetails(user);

            when(userRepository.existsByEmail(request.email())).thenReturn(false);
            when(userRepository.existsByUsername(request.username())).thenReturn(false);
            when(passwordEncoder.encode(request.password())).thenReturn("hash");
            when(userRepository.save(any(User.class))).thenReturn(user);
            when(userDetailsService.loadUserByUsername(user.getEmail())).thenReturn(userDetails);
            when(jwtService.generateAccessToken(userDetails)).thenReturn("access-token");
            when(jwtService.generateRefreshToken(userDetails)).thenReturn("refresh-token");
            when(jwtService.getAccessTokenExpiration()).thenReturn(3600000L);
            when(jwtService.getRefreshTokenExpiration()).thenReturn(604800000L);

            var response = authService.register(request);

            assertThat(response.accessToken()).isEqualTo("access-token");
            assertThat(response.refreshToken()).isEqualTo("refresh-token");
            verify(emailService).sendWelcomeEmail(any(User.class));
            verify(refreshTokenRepository).save(any(RefreshToken.class));
        }

        @Test
        @DisplayName("deve lançar CONFLICT quando e-mail já está em uso")
        void emailConflict() {
            var request = new RegisterRequest("julio1", "julio@test.com", "senha123");
            when(userRepository.existsByEmail(request.email())).thenReturn(true);

            assertThatThrownBy(() -> authService.register(request))
                    .isInstanceOf(ApiException.class)
                    .hasMessageContaining("E-mail");
        }

        @Test
        @DisplayName("deve lançar CONFLICT quando username já está em uso")
        void usernameConflict() {
            var request = new RegisterRequest("julio1", "julio@test.com", "senha123");
            when(userRepository.existsByEmail(request.email())).thenReturn(false);
            when(userRepository.existsByUsername(request.username())).thenReturn(true);

            assertThatThrownBy(() -> authService.register(request))
                    .isInstanceOf(ApiException.class)
                    .hasMessageContaining("usuário");
        }
    }

    // ── login ──────────────────────────────────────────────────────
    @Nested
    @DisplayName("login()")
    class Login {

        @Test
        @DisplayName("deve retornar tokens quando credenciais válidas")
        void success() {
            var request = new LoginRequest("julio@test.com", "senha123");
            var user = buildUser();
            var userDetails = buildUserDetails(user);

            when(userRepository.findByEmail(request.email())).thenReturn(Optional.of(user));
            when(userDetailsService.loadUserByUsername(user.getEmail())).thenReturn(userDetails);
            when(jwtService.generateAccessToken(userDetails)).thenReturn("access-token");
            when(jwtService.generateRefreshToken(userDetails)).thenReturn("refresh-token");
            when(jwtService.getAccessTokenExpiration()).thenReturn(3600000L);
            when(jwtService.getRefreshTokenExpiration()).thenReturn(604800000L);

            var response = authService.login(request);

            assertThat(response.accessToken()).isEqualTo("access-token");
            verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
        }

        @Test
        @DisplayName("deve lançar exceção quando credenciais inválidas")
        void invalidCredentials() {
            var request = new LoginRequest("julio@test.com", "senha-errada");
            doThrow(new BadCredentialsException("bad credentials"))
                    .when(authenticationManager).authenticate(any());

            assertThatThrownBy(() -> authService.login(request))
                    .isInstanceOf(BadCredentialsException.class);
        }
    }

    // ── logout ─────────────────────────────────────────────────────
    @Nested
    @DisplayName("logout()")
    class Logout {

        @Test
        @DisplayName("deve revogar o refresh token existente")
        void revokesToken() {
            var token = RefreshToken.builder()
                    .token("rt")
                    .user(buildUser())
                    .revoked(false)
                    .expiresAt(OffsetDateTime.now().plusDays(7))
                    .build();

            when(refreshTokenRepository.findByToken("rt")).thenReturn(Optional.of(token));

            authService.logout("rt");

            assertThat(token.isRevoked()).isTrue();
            verify(refreshTokenRepository).save(token);
        }

        @Test
        @DisplayName("deve ignorar silenciosamente token inexistente")
        void silentOnMissingToken() {
            when(refreshTokenRepository.findByToken(anyString())).thenReturn(Optional.empty());
            authService.logout("invalid-rt");
            verify(refreshTokenRepository, never()).save(any());
        }
    }

    // ── resetPassword ──────────────────────────────────────────────
    @Nested
    @DisplayName("resetPassword()")
    class ResetPassword {

        @Test
        @DisplayName("deve redefinir senha e revogar refresh tokens")
        void success() {
            var user = buildUser();
            var resetToken = PasswordResetToken.builder()
                    .token("valid-token")
                    .user(user)
                    .used(false)
                    .expiresAt(OffsetDateTime.now().plusMinutes(10))
                    .build();

            when(passwordResetTokenRepository.findByToken("valid-token")).thenReturn(Optional.of(resetToken));
            when(passwordEncoder.encode("nova-senha")).thenReturn("novo-hash");

            authService.resetPassword(new ResetPasswordRequest("valid-token", "nova-senha"));

            assertThat(user.getPasswordHash()).isEqualTo("novo-hash");
            assertThat(resetToken.isUsed()).isTrue();
            verify(refreshTokenRepository).revokeAllByUser(user);
        }

        @Test
        @DisplayName("deve lançar exceção para token expirado")
        void expiredToken() {
            var resetToken = PasswordResetToken.builder()
                    .token("expired-token")
                    .user(buildUser())
                    .used(false)
                    .expiresAt(OffsetDateTime.now().minusMinutes(1))
                    .build();

            when(passwordResetTokenRepository.findByToken("expired-token")).thenReturn(Optional.of(resetToken));

            assertThatThrownBy(() -> authService.resetPassword(new ResetPasswordRequest("expired-token", "nova")))
                    .isInstanceOf(ApiException.class)
                    .hasMessageContaining("expirado");
        }
    }
}