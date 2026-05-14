package com.example.demo.serviceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.st,ereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.example.demo.dto.LoginDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.User;
import com.example.demo.entity.Role;
import com.example.demo.exception.InvalidCredentialsException;
import com.example.demo.exception.UserAlreadyExistsException;
import com.example.demo.exception.ValidationException;
import com.example.demo.repository.UserRepository;
import com.example.demo.securityConfig.JwtUtil;
import com.example.demo.service.AuthService;
 
@Service
public class AuthServiceImpl implements AuthService {
    private final UserRepository usersRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    
    // Injected via constructor:
    @Autowired 
    public AuthServiceImpl(UserRepository usersRepo, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.usersRepo = usersRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }
 
    @Override
    @Transactional 
    public UserDTO signup(UserDTO userDTO) throws ValidationException, UserAlreadyExistsException {


        // 1. Basic Validation - Checks if a user with the same email already exists.
        if (usersRepo.findByEmail(userDTO.getEmail()) != null) {
            throw new UserAlreadyExistsException("User with email " + userDTO.getEmail() + " already exists.");
        }
 
        // 2. Map DTO to Entity - Creates a new User entity from the incoming UserDTO.
        // Sets name, email, phone, and default status "ACTIVE".
        User user = new User();
        user.setName(userDTO.getName());
        user.setEmail(userDTO.getEmail());
        user.setPhone(userDTO.getPhone());
        user.setStatus("ACTIVE");
 
        // 3. Handle Role (Directly using the Enum from DTO)
        if (userDTO.getRole() != null) {
            user.setRole(userDTO.getRole());
        } else {
            // Optional: Default to a safe role if the request didn't include one
            user.setRole(Role.Admin);
        }

        // 4. Encrypt Password
        if (userDTO.getPassword() != null && !userDTO.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(userDTO.getPassword()));
        } else {
            throw new ValidationException("Password is required for signup");
        }
        User savedUser = usersRepo.save(user);
        return convertToDTO(savedUser);
    }
 
    @Override
    @Transactional(readOnly = true) 
    public LoginDTO login(LoginDTO loginDTO) throws ValidationException, InvalidCredentialsException {
        
        // Find User by Email
        User user = usersRepo.findByEmail(loginDTO.getEmail());

        if (user == null || !passwordEncoder.matches(loginDTO.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new InvalidCredentialsException("Account is not active");
        }
        // Generate JWT token
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        LoginDTO response = new LoginDTO();
        response.setEmail(user.getEmail());
        response.setToken(token);
        return response;
    }
 
    private UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setUserId(user.getUserId());
        dto.setName(user.getName());
        dto.setRole(user.getRole()); 
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setStatus(user.getStatus());
        return dto;
    }

}

{/* 
🔹 Summary
Signup → Validates, encrypts password, saves user, returns DTO.

Login → Validates credentials, checks status, generates JWT, returns token.

Security → Passwords are always encrypted, JWT ensures stateless authentication.

Exceptions → Clear custom exceptions for invalid credentials, duplicate users, or missing data.
*/} 