package com.example.demo.serviceTest;


import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.serviceImpl.UserServiceImpl;
import java.util.List;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository repository;

    @InjectMocks
    private UserServiceImpl service;

    private User sampleEntity() {
        User user = new User();
        user.setUserId(1L);
        user.setName("Admin");
        user.setEmail("admin@test.com");
        user.setPhone("9999999999");
        user.setRole(Role.Admin);
        user.setStatus("ACTIVE");
        user.setPassword("pwd");
        return user;
    }

    @Test
    void insertNewUser_success() {

        when(repository.save(any()))
                .thenReturn(sampleEntity());

        UserDTO dto = new UserDTO();
        dto.setName("Admin");

        UserDTO result = service.insertNewUser(dto);

        assertNotNull(result);
        assertEquals("Admin", result.getName());
    }

    @Test
    void fetchByUserId_success() {

        when(repository.findById(1L))
                .thenReturn(Optional.of(sampleEntity()));

        UserDTO result = service.fetchByUserId(1L);

        assertEquals(1L, result.getUserId());
    }

    @Test
    void findByRole_success() {

        when(repository.findByRole(Role.Admin))
                .thenReturn(List.of(sampleEntity()));

        List<UserDTO> result = service.findByRole(Role.Admin);

        assertEquals(1, result.size());
    }

    @Test
    void updateUserStatus_success() {

        when(repository.findById(1L))
                .thenReturn(Optional.of(sampleEntity()));
        when(repository.save(any()))
                .thenReturn(sampleEntity());

        UserDTO result = service.updateUserStatus(1L, "INACTIVE");

        assertNotNull(result);
    }
}