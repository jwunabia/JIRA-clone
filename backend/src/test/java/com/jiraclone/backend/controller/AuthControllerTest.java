package com.jiraclone.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jiraclone.backend.dto.auth.AuthResponse;
import com.jiraclone.backend.dto.auth.LoginRequest;
import com.jiraclone.backend.dto.auth.SignupRequest;
import com.jiraclone.backend.dto.user.UserResponse;
import com.jiraclone.backend.entity.User;
import com.jiraclone.backend.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Controller layer tests using @WebMvcTest.
 * Tests HTTP layer: request/response, validation, status codes.
 * Service is mocked.
 */
@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false) // Disable security filters for simpler testing
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AuthService authService;

    @Test
    void signup_ValidRequest_Returns200() throws Exception {
        SignupRequest request = new SignupRequest();
        request.setEmail("test@example.com");
        request.setPassword("password123");
        request.setName("Test User");

        UserResponse userResponse = UserResponse.builder()
                .id(1L)
                .email("test@example.com")
                .name("Test User")
                .build();

        AuthResponse authResponse = AuthResponse.builder()
                .token("fake.jwt.token")
                .user(userResponse)
                .build();

        when(authService.signup(any(SignupRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/signup")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").value("fake.jwt.token"))
                .andExpect(jsonPath("$.data.user.email").value("test@example.com"));
    }

    @Test
    void signup_InvalidEmail_Returns400() throws Exception {
        SignupRequest request = new SignupRequest();
        request.setEmail("not-an-email");
        request.setPassword("password123");
        request.setName("Test User");

        mockMvc.perform(post("/api/auth/signup")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void login_ValidRequest_Returns200() throws Exception {
        LoginRequest request = new LoginRequest();
        request.setEmail("test@example.com");
        request.setPassword("password123");

        UserResponse userResponse = UserResponse.builder()
                .id(1L)
                .email("test@example.com")
                .name("Test User")
                .build();

        AuthResponse authResponse = AuthResponse.builder()
                .token("fake.jwt.token")
                .user(userResponse)
                .build();

        when(authService.login(any(LoginRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").exists());
    }

    @Test
    @WithMockUser // Simulate authenticated user
    void getCurrentUser_Returns200() throws Exception {
        User mockUser = User.builder()
                .id(1L)
                .email("test@example.com")
                .name("Test User")
                .build();

        UserResponse userResponse = UserResponse.from(mockUser);
        when(authService.getMe(any(User.class))).thenReturn(userResponse);

        mockMvc.perform(get("/api/auth/me")
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value("test@example.com"));
    }
}
