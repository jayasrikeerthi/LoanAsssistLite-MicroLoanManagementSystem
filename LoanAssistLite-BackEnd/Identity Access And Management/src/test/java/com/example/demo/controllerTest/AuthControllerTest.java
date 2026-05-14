package com.example.demo.controllerTest;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.example.demo.controller.AuthController;
import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.securityConfig.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;

@WebMvcTest(AuthController.class) //  Boots up only the web layer (controllers, filters, etc.) for testing.
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean // Provides mocked versions of dependencies so you don’t hit the real DB or JWT generator.      
    private UserRepository userRepository;

    @MockitoBean
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private JwtUtil jwtUtil;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void signup_success() throws Exception {

        User requestUser = new User();
        requestUser.setName("John");
        requestUser.setEmail("john@test.com");
        requestUser.setPassword("Abcd@123");
        requestUser.setRole(Role.Admin);

        User savedUser = new User();
        savedUser.setUserId(1L);
        savedUser.setName("John");
        savedUser.setEmail("john@test.com");
        savedUser.setPassword("$2a$10$encodedHashValue");
        savedUser.setRole(Role.Admin);

        when(userRepository.findAllByEmailIgnoreCase("john@test.com")).thenReturn(List.of());
        when(passwordEncoder.encode("Abcd@123")).thenReturn("$2a$10$encodedHashValue");
        when(userRepository.save(any(User.class))).thenReturn(savedUser);
        when(jwtUtil.generateToken("john@test.com", "Admin")).thenReturn("mock-jwt-token");

        mockMvc.perform(post("/loanAssistLite/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestUser)))
            .andExpect(status().isCreated())
            .andExpect(content().string("mock-jwt-token"));
    }

    @Test
    void login_success() throws Exception {

        User dbUser = new User();
        dbUser.setUserId(1L);
        dbUser.setEmail("john@test.com");
        dbUser.setPassword("$2a$10$encodedHashValue");
        dbUser.setRole(Role.Admin);

        when(userRepository.findAllByEmailIgnoreCase("john@test.com")).thenReturn(List.of(dbUser));
        when(passwordEncoder.matches("Abcd@123", "$2a$10$encodedHashValue")).thenReturn(true);
        when(jwtUtil.generateToken("john@test.com", "Admin")).thenReturn("mock-jwt-token");

        User loginRequest = new User();
        loginRequest.setEmail("john@test.com");
        loginRequest.setPassword("Abcd@123");

        mockMvc.perform(post("/loanAssistLite/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(content().string("mock-jwt-token"));
    }
    
    // Simulates a login request with wrong password. Mocks password check to fail.
    @Test
    void login_failure_invalidCredentials() throws Exception {

        User dbUser = new User();
        dbUser.setEmail("john@test.com");
        dbUser.setPassword("$2a$10$encodedHashValue");
        dbUser.setRole(Role.Admin);

        when(userRepository.findAllByEmailIgnoreCase("john@test.com")).thenReturn(List.of(dbUser));
        when(passwordEncoder.matches("Wrong@123", "$2a$10$encodedHashValue")).thenReturn(false);

        User loginRequest = new User();
        loginRequest.setEmail("john@test.com");
        loginRequest.setPassword("Wrong@123");

        mockMvc.perform(post("/loanAssistLite/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
            .andExpect(status().isUnauthorized())
                .andExpect(content().string("Invalid Credentials"));
    }
}

