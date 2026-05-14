package com.example.demo.serviceTest;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mock ito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.example.demo.dto.LoginDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.exception.InvalidCredentialsException;
import com.example.demo.exception.UserAlreadyExistsException;
import com.example.demo.repository.UserRepository;
import com.example.demo.securityConfig.JwtUtil;
import com.example.demo.serviceImpl.AuthServiceImpl;


// Enables Mockito in JUnit 5. This allows you to use @Mock and @InjectMocks.
@ExtendWith(MockitoExtension.class)
public class AuthServiceTest {

// Mocks → Replace real dependencies with test doubles:
    @Mock // mocked DB.
    private UserRepository userRepository;

    @Mock // mocked password hashing.
    private PasswordEncoder passwordEncoder;
 
    @Mock //  mocked JWT generator
    private JwtUtil jwtUtil;

    @InjectMocks // Creates an instance of AuthServiceImpl and injects the mocks into it.
    private AuthServiceImpl authService;

    /* ==========================
       SIGNUP SUCCESS
       ========================== */
    @Test
    void signup_success() {

        UserDTO dto = new UserDTO();
        dto.setName("John");
        dto.setEmail("john@test.com");
        dto.setPassword("1234");
        dto.setRole(Role.Admin);

        when(userRepository.findByEmail("john@test.com"))
                .thenReturn(null);
        when(passwordEncoder.encode("1234"))
                .thenReturn("encoded"); // Mocks password encoding and save.
        when(userRepository.save(any()))
                .thenAnswer(inv -> inv.getArgument(0));

        UserDTO saved = authService.signup(dto);

        assertNotNull(saved);
        assertEquals("john@test.com", saved.getEmail()); // Asserts that the returned DTO has the correct email.
    }

    /* ==========================
       SIGNUP DUPLICATE USER
       ========================== */
    @Test
    void signup_duplicateUser_throwsException() {

        UserDTO dto = new UserDTO();
        dto.setEmail("john@test.com");

        when(userRepository.findByEmail("john@test.com"))
                .thenReturn(new User());

        assertThrows(UserAlreadyExistsException.class,
                () -> authService.signup(dto));
    }

    /* ==========================
       LOGIN SUCCESS
       ========================== */
    @Test
    void login_success() {

        User user = new User();
        user.setEmail("john@test.com");
        user.setPassword("encoded");
        user.setRole(Role.Admin);
        user.setStatus("ACTIVE");

        LoginDTO login = new LoginDTO();
        login.setEmail("john@test.com");
        login.setPassword("1234");

        when(userRepository.findByEmail("john@test.com"))
                .thenReturn(user);
        when(passwordEncoder.matches("1234", "encoded"))
                .thenReturn(true);
        when(jwtUtil.generateToken(any(), any()))
                .thenReturn("token");

        LoginDTO result = authService.login(login);

        assertNotNull(result.getToken());
    }

    /* ==========================
       LOGIN INVALID PASSWORD
       ========================== */
    @Test
    void login_invalidPassword_throwsException() {

        User user = new User();
        user.setEmail("john@test.com");
        user.setPassword("encoded");
        user.setRole(Role.Admin);
        user.setStatus("ACTIVE");

        LoginDTO login = new LoginDTO();
        login.setEmail("john@test.com");
        login.setPassword("wrong");

        when(userRepository.findByEmail("john@test.com"))
                .thenReturn(user);
        when(passwordEncoder.matches("wrong", "encoded"))
                .thenReturn(false);

        assertThrows(InvalidCredentialsException.class,
                () -> authService.login(login));
    }
}