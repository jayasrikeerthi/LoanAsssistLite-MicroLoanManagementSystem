package com.example.demo.service;

import com.example.demo.dto.LoginDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.exception.InvalidCredentialsException;
import com.example.demo.exception.UserAlreadyExistsException;
import com.example.demo.exception.ValidationException;
 
public interface AuthService {
    public UserDTO signup(UserDTO userDTO) throws ValidationException, UserAlreadyExistsException;
    public LoginDTO login(LoginDTO loginDTO) throws ValidationException, InvalidCredentialsException;
}
