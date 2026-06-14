package com.nexusplay.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.nexusplay.modules.auth.dto.LoginRequest;
import com.nexusplay.modules.auth.dto.RegisterRequest;
import com.nexusplay.modules.auth.repository.RefreshTokenRepository;
import com.nexusplay.modules.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("[Integração] AuthController")
class AuthControllerIntegrationTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired UserRepository userRepository;
    @Autowired RefreshTokenRepository refreshTokenRepository;

    @MockBean com.nexusplay.modules.notification.email.EmailService emailService;
    @MockBean org.springframework.data.redis.core.StringRedisTemplate redisTemplate;

    @BeforeEach
    void cleanUp() {
        // Apaga tokens antes dos users para respeitar a FK constraint
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();
        doNothing().when(emailService).sendWelcomeEmail(any());
        doNothing().when(emailService).sendPasswordResetEmail(any(), any(), any(Integer.class));
    }

    @Nested
    @DisplayName("POST /api/auth/register")
    class Register {

        @Test
        @DisplayName("deve retornar 201 com tokens quando dados válidos")
        void success() throws Exception {
            var body = objectMapper.writeValueAsString(
                    new RegisterRequest("testuser", "test@nexusplay.com", "senha1234"));

            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.accessToken").isNotEmpty())
                    .andExpect(jsonPath("$.refreshToken").isNotEmpty());
        }

        @Test
        @DisplayName("deve retornar 409 para e-mail duplicado")
        void duplicateEmail() throws Exception {
            var body = objectMapper.writeValueAsString(
                    new RegisterRequest("user1", "dup@nexusplay.com", "senha1234"));
            mockMvc.perform(post("/api/auth/register")
                    .contentType(MediaType.APPLICATION_JSON).content(body));

            var body2 = objectMapper.writeValueAsString(
                    new RegisterRequest("user2", "dup@nexusplay.com", "senha1234"));
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body2))
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("E-mail")));
        }

        @Test
        @DisplayName("deve retornar 409 para username duplicado")
        void duplicateUsername() throws Exception {
            var body = objectMapper.writeValueAsString(
                    new RegisterRequest("dupuser", "a@nexusplay.com", "senha1234"));
            mockMvc.perform(post("/api/auth/register")
                    .contentType(MediaType.APPLICATION_JSON).content(body));

            var body2 = objectMapper.writeValueAsString(
                    new RegisterRequest("dupuser", "b@nexusplay.com", "senha1234"));
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body2))
                    .andExpect(status().isConflict())
                    .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("usuário")));
        }

        @Test
        @DisplayName("deve retornar 400 para senha curta")
        void shortPassword() throws Exception {
            var body = objectMapper.writeValueAsString(
                    new RegisterRequest("user3", "c@nexusplay.com", "123"));
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isBadRequest());
        }

        @Test
        @DisplayName("deve retornar 400 para e-mail inválido")
        void invalidEmail() throws Exception {
            var body = objectMapper.writeValueAsString(
                    new RegisterRequest("user4", "not-an-email", "senha1234"));
            mockMvc.perform(post("/api/auth/register")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isBadRequest());
        }
    }

    @Nested
    @DisplayName("POST /api/auth/login")
    class Login {

        @BeforeEach
        void register() throws Exception {
            refreshTokenRepository.deleteAll();

            var body = objectMapper.writeValueAsString(
                    new RegisterRequest("loginuser", "login@nexusplay.com", "senha1234"));
            mockMvc.perform(post("/api/auth/register")
                    .contentType(MediaType.APPLICATION_JSON).content(body));

            Thread.sleep(1100);
        }

        @Test
        @DisplayName("deve retornar 200 com tokens para credenciais válidas")
        void success() throws Exception {
            var body = objectMapper.writeValueAsString(
                    new LoginRequest("login@nexusplay.com", "senha1234"));
            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.accessToken").isNotEmpty())
                    .andExpect(jsonPath("$.refreshToken").isNotEmpty())
                    .andExpect(jsonPath("$.expiresIn").isNumber());
        }

        @Test
        @DisplayName("deve retornar 401 para senha errada")
        void wrongPassword() throws Exception {
            var body = objectMapper.writeValueAsString(
                    new LoginRequest("login@nexusplay.com", "senha-errada"));
            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isUnauthorized());
        }

        @Test
        @DisplayName("deve retornar 401 para e-mail inexistente")
        void unknownEmail() throws Exception {
            var body = objectMapper.writeValueAsString(
                    new LoginRequest("nao@existe.com", "senha1234"));
            mockMvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isUnauthorized());
        }
    }
}