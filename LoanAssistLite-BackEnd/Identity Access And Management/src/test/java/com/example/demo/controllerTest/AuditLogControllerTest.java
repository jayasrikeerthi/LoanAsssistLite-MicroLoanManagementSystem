package com.example.demo.controllerTest;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import java.time.LocalDateTime;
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
import com.example.demo.controller.AuditLogController;
import com.example.demo.controller.GlobalExceptionHandler;
import com.example.demo.dto.AuditLogDTO;
import com.example.demo.dto.AuditLogResponseDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.Role;
import com.example.demo.service.AuditLogService;
import com.fasterxml.jackson.databind.ObjectMapper;

@ExtendWith(MockitoExtension.class) 
// Enables Mockito with JUnit 5, so we can use @Mock and inject mocks into the controller
class AuditLogControllerTest {

        private static final String BASE = "/loanAssistLite/AuditLog";

    @Mock 
    private AuditLogService auditLogService; // // Mocked service dependency

    private MockMvc mockMvc; // Used to simulate HTTP requests to the controller
    private ObjectMapper objectMapper; // For converting objects to JSON

    private AuditLogDTO sampleLogDTO;
    private AuditLogResponseDTO sampleResponseDTO;
    private UserDTO sampleUserDTO;

    @BeforeEach
    void setUp() {
        AuditLogController controller = new AuditLogController();
        ReflectionTestUtils.setField(controller, "auditLogService", auditLogService);

        // // Build MockMvc with standalone setup and global exception handler
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        objectMapper = new ObjectMapper();
        objectMapper.findAndRegisterModules(); //Register modules for Java 8 date/time support

        // Sample user DTO used in responses
        sampleUserDTO = new UserDTO();
        sampleUserDTO.setUserId(1L);
        sampleUserDTO.setName("Alice");
        sampleUserDTO.setRole(Role.Admin);
        sampleUserDTO.setEmail("alice@bank.com");
        sampleUserDTO.setStatus("Active");

        // Sample audit log DTO used for requests
        sampleLogDTO = new AuditLogDTO();
        sampleLogDTO.setAuditId(10L);
        sampleLogDTO.setUserId(1L);
        sampleLogDTO.setAction("LOGIN");
        sampleLogDTO.setResource("AuthService");
        sampleLogDTO.setTimestamp(LocalDateTime.now());
        sampleLogDTO.setDetails("User logged in");

        // Sample response DTO used for controller responses
        sampleResponseDTO = new AuditLogResponseDTO();
        sampleResponseDTO.setAuditId(10L);
        sampleResponseDTO.setUser(sampleUserDTO);
        sampleResponseDTO.setAction("LOGIN");
        sampleResponseDTO.setResource("AuthService");
        sampleResponseDTO.setTimestamp(LocalDateTime.now());
        sampleResponseDTO.setDetails("User logged in");
    }

    // ─── CREATE AUDIT LOG ────────────────────────────────────────────────    @Test
    void createAuditLog_validPayload_returns201() throws Exception {
        
        // Mock service to return DTOs when called
        when(auditLogService.createNewLog(any(AuditLogDTO.class))).thenReturn(sampleLogDTO);
        when(auditLogService.fetchByLogId(10L)).thenReturn(sampleResponseDTO);

        // Perform POST request and assert response
        mockMvc.perform(post(BASE + "/new")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleLogDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.action").value("LOGIN"));
    }

    // ─── FETCH ALL LOGS ──────────────────────────────────────────────────    @Test
    void createAuditLog_returnsUserDetails() throws Exception {
        
        // Create a second log for testing multiple results
        when(auditLogService.createNewLog(any(AuditLogDTO.class))).thenReturn(sampleLogDTO);
        when(auditLogService.fetchByLogId(10L)).thenReturn(sampleResponseDTO);

        mockMvc.perform(post(BASE + "/new")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleLogDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.user.name").value("Alice"));
    }
    
    // ─── FETCH BY ID ─────────────────────────────────────────────────────    @Test
    void getAllAuditLogs_returns200WithList() throws Exception {
        AuditLogResponseDTO second = new AuditLogResponseDTO();
        second.setAuditId(11L);
        second.setUser(sampleUserDTO);
        second.setAction("LOGOUT");
        second.setResource("AuthService");
        second.setTimestamp(LocalDateTime.now());

        when(auditLogService.fetchAllLogs()).thenReturn(Arrays.asList(sampleResponseDTO, second));

        mockMvc.perform(get(BASE + "/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2));
    }
   

    @Test
    void getAllAuditLogs_emptyList_returnsEmpty() throws Exception {
        
        // Simulate service throwing exception for missing log
        when(auditLogService.fetchAllLogs()).thenReturn(Collections.emptyList());

        mockMvc.perform(get(BASE + "/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(0));
    }

    @Test
    void getAuditLogById_existingId_returns200() throws Exception {
        when(auditLogService.fetchByLogId(10L)).thenReturn(sampleResponseDTO);

        mockMvc.perform(get(BASE + "/AuditLogId/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.auditId").value(10));
    }

    @Test
    void getAuditLogById_notFound_returns404() throws Exception {
        when(auditLogService.fetchByLogId(99L))
                .thenThrow(new RuntimeException("Audit log not found with ID: 99"));

        mockMvc.perform(get(BASE + "/AuditLogId/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getAuditLogById_returnsCorrectAction() throws Exception {
        when(auditLogService.fetchByLogId(10L)).thenReturn(sampleResponseDTO);

        mockMvc.perform(get(BASE + "/AuditLogId/10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.action").value("LOGIN"));
    }

    // ─── FETCH BY USER ID ────────────────────────────────────────────────
    @Test
    void getAuditLogsByUserId_returns200() throws Exception {
        when(auditLogService.fetchByUserId(1L)).thenReturn(Collections.singletonList(sampleResponseDTO));

        mockMvc.perform(get(BASE + "/userId/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1));
    }

    @Test
    void getAuditLogsByUserId_noLogs_returnsEmpty() throws Exception {
        when(auditLogService.fetchByUserId(99L)).thenReturn(Collections.emptyList());

        mockMvc.perform(get(BASE + "/userId/99"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(0));
    }

    // ─── FETCH BY ACTION ─────────────────────────────────────────────────
    @Test
    void getAuditLogsByAction_returns200() throws Exception {
        when(auditLogService.fetchByAction("LOGIN")).thenReturn(Collections.singletonList(sampleResponseDTO));

        mockMvc.perform(get(BASE + "/action/LOGIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1));
    }

    @Test
    void getAuditLogsByAction_noLogs_returnsEmpty() throws Exception {
        when(auditLogService.fetchByAction("DELETE")).thenReturn(Collections.emptyList());

        mockMvc.perform(get(BASE + "/action/DELETE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(0));
    }


}