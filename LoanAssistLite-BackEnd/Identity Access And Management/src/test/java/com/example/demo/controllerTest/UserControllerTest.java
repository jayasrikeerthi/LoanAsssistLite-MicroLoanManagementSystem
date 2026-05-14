package com.example.demo.controllerTest;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.Arrays;
import java.util.Collections;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.example.demo.controller.GlobalExceptionHandler;
import com.example.demo.controller.UserController;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.Role;
import com.example.demo.service.UserService;
import com.fasterxml.jackson.databind.ObjectMapper;

@ExtendWith(MockitoExtension.class)
class UserControllerTest {

        private static final String BASE = "/loanAssistLite/users";

    @Mock
    private UserService userService;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;
    private UserDTO sampleDTO;

    @BeforeEach
    void setUp() {
        UserController controller = new UserController();
        ReflectionTestUtils.setField(controller, "userService", userService);

        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        objectMapper = new ObjectMapper();

        sampleDTO = new UserDTO();
        sampleDTO.setUserId(1L);
        sampleDTO.setName("Alice");
        sampleDTO.setRole(Role.LoanOfficer);
        sampleDTO.setEmail("alice@bank.com");
        sampleDTO.setPhone("1234567890");
        sampleDTO.setStatus("Active");
    }

    @Test
    void createUser_validPayload_returns201() throws Exception {
        when(userService.insertNewUser(any(UserDTO.class))).thenReturn(sampleDTO);

        mockMvc.perform(post(BASE + "/add")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.name").value("Alice"));
    }

    @Test
    void createUser_returnsCreatedUserEmail() throws Exception {
        when(userService.insertNewUser(any(UserDTO.class))).thenReturn(sampleDTO);

        mockMvc.perform(post(BASE + "/add")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.email").value("alice@bank.com"));
    }

    @Test
    void createUser_returnsCreatedUserRole() throws Exception {
        when(userService.insertNewUser(any(UserDTO.class))).thenReturn(sampleDTO);

        mockMvc.perform(post(BASE + "/add")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.role").value("LoanOfficer"));
    }

    @Test
    void createUser_callsServiceOnce() throws Exception {
        when(userService.insertNewUser(any(UserDTO.class))).thenReturn(sampleDTO);

        mockMvc.perform(post(BASE + "/add")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleDTO)))
                .andExpect(status().isCreated());

        verify(userService, times(1)).insertNewUser(any(UserDTO.class));
    }

    @Test
    void getAllUsers_returnsListOf200() throws Exception {
        UserDTO second = new UserDTO();
        second.setUserId(2L);
        second.setName("Bob");
        second.setRole(Role.Auditor);
        second.setEmail("bob@bank.com");
        second.setStatus("Active");

        when(userService.fetchAllUsers()).thenReturn(Arrays.asList(sampleDTO, second));

        mockMvc.perform(get(BASE + "/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2));
    }

    @Test
    void getAllUsers_emptyList_returnsEmptyArray() throws Exception {
        when(userService.fetchAllUsers()).thenReturn(Collections.emptyList());

        mockMvc.perform(get(BASE + "/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(0));
    }

    @Test
    void getUserById_existingId_returns200() throws Exception {
        when(userService.fetchByUserId(1L)).thenReturn(sampleDTO);

        mockMvc.perform(get(BASE + "/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.userId").value(1));
    }

    @Test
    void getUserById_notFound_returns404() throws Exception {
        when(userService.fetchByUserId(99L))
                .thenThrow(new RuntimeException("User not found with ID: 99"));

        mockMvc.perform(get(BASE + "/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getUserById_returnsCorrectName() throws Exception {
        when(userService.fetchByUserId(1L)).thenReturn(sampleDTO);

        mockMvc.perform(get(BASE + "/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Alice"));
    }

    @Test
    void deleteUser_existingId_returns200() throws Exception {
        when(userService.deleteByUserId(1L)).thenReturn("User deleted successfully with ID: 1");

        mockMvc.perform(delete(BASE + "/delete/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value("User deleted successfully with ID: 1"));
    }

    @Test
    void deleteUser_notFound_returns404() throws Exception {
        doThrow(new RuntimeException("User not found with ID: 99"))
                .when(userService).deleteByUserId(99L);

        mockMvc.perform(delete(BASE + "/delete/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void updateUser_existingId_returns200() throws Exception {
        UserDTO updated = new UserDTO();
        updated.setUserId(1L);
        updated.setName("Alice Updated");
        updated.setRole(Role.Manager);
        updated.setEmail("updated@bank.com");
        updated.setStatus("Active");

        when(userService.updateUser(eq(1L), any(UserDTO.class))).thenReturn(updated);

        mockMvc.perform(put(BASE + "/update/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Alice Updated"));
    }

    @Test
    void updateUser_notFound_returns404() throws Exception {
        when(userService.updateUser(eq(99L), any(UserDTO.class)))
                .thenThrow(new RuntimeException("User not found with ID: 99"));

        mockMvc.perform(put(BASE + "/update/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleDTO)))
                .andExpect(status().isNotFound());
    }

    @Test
    void findByStatus_returnsMatchingUsers() throws Exception {
        when(userService.findByStatus("Active")).thenReturn(Collections.singletonList(sampleDTO));

        mockMvc.perform(get(BASE + "/status/Active"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1));
    }

    @Test
    void findByStatus_noResults_returnsEmpty() throws Exception {
        when(userService.findByStatus("Suspended")).thenReturn(Collections.emptyList());

        mockMvc.perform(get(BASE + "/status/Suspended"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(0));
    }

    @Test
    void updateStatus_success_returns200() throws Exception {
        UserDTO inactive = new UserDTO();
        inactive.setUserId(1L);
        inactive.setStatus("Inactive");

        when(userService.updateUserStatus(1L, "Inactive")).thenReturn(inactive);

        mockMvc.perform(put(BASE + "/1/status").param("status", "Inactive"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("Inactive"));
    }

    @Test
    void updateStatus_notFound_returns404() throws Exception {
        when(userService.updateUserStatus(99L, "Inactive"))
                .thenThrow(new RuntimeException("User not found with ID: 99"));

        mockMvc.perform(put(BASE + "/99/status").param("status", "Inactive"))
                .andExpect(status().isNotFound());
    }

    @Test
    void findByRole_returnsMatchingUsers() throws Exception {
        when(userService.findByRole(Role.LoanOfficer)).thenReturn(Collections.singletonList(sampleDTO));

        mockMvc.perform(get(BASE + "/role/LoanOfficer"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1));
    }

    @Test
    void findByRole_noResults_returnsEmpty() throws Exception {
        when(userService.findByRole(Role.Collections)).thenReturn(Collections.emptyList());

        mockMvc.perform(get(BASE + "/role/Collections"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(0));
    }
}