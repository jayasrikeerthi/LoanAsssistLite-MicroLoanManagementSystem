package com.example.demo.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
 
public class LoginDTO {
 
    @NotBlank(message = "Email is required")  // Ensures it isn't "null"
    @Email(message = "Email should be valid") // Ensures it follows  a standard email format
    private String email;

    @NotBlank(message = "Password is required")
    private String password;
    
    private String token; // hold the jwt token
    
    public LoginDTO() {} 
    public LoginDTO(String email, String password) {
        this.email = email;
        this.password = password;
    }
 
    // Getters and Setters
    public String getEmail() {
        return email;
    }
 
    public void setEmail(String email) {
        this.email = email;
    }
 
    public String getPassword() {
        return password;
    }
 
    public void setPassword(String password) {
        this.password = password;
    }
 
    public String getToken() {
        return token;
    }
 
    public void setToken(String token) {
        this.token = token;
    }

}
 
