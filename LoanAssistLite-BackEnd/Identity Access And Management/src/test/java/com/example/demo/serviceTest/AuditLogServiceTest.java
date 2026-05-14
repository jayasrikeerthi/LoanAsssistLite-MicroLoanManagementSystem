package com.example.demo.serviceTest;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import com.example.demo.dto.AuditLogDTO;
import com.example.demo.entity.AuditLog;
import com.example.demo.entity.User;
import com.example.demo.repository.AuditLogRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.serviceImpl.AuditLogServiceImpl;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.example.demo.dto.AuditLogResponseDTO;
import com.example.demo.entity.Role;

@ExtendWith(MockitoExtension.class) // Enables Mockito in JUnit 5. This allows you to use @Mock and @InjectMocks. 
class AuditLogServiceImplTest {
    
    //  Replace real DB repositories with test doubles.
    @Mock
    private AuditLogRepository auditLogRepository;

    @Mock 
    private UserRepository userRepository;

    @InjectMocks // Creates an instance of AuditLogServiceImpl and injects the mocks.
    private AuditLogServiceImpl service;

    // Provide reusable test data:
    private User sampleUser() {
        User user = new User();
        user.setUserId(1L);
        user.setName("Admin");
        user.setRole(Role.Admin);
        return user;
    }
    // Provide reusable test data:
    private AuditLog sampleAuditLog() {
        AuditLog log = new AuditLog();
        log.setAuditId(1L);
        log.setUser(sampleUser());
        log.setAction("CREATE");
        log.setResource("APPLICATION");
        log.setTimestamp(LocalDateTime.now());
        return log;
    }

    @Test
    void createNewLog_success() {

        AuditLogDTO dto = new AuditLogDTO();
        dto.setUserId(1L);
        dto.setAction("CREATE");

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(sampleUser()));
        when(auditLogRepository.save(any()))
                .thenReturn(sampleAuditLog());

        AuditLogDTO result = service.createNewLog(dto);

        assertNotNull(result);
        assertEquals("CREATE", result.getAction());
    }

    @Test
    void fetchByLogId_success() {

        when(auditLogRepository.findById(1L))
                .thenReturn(Optional.of(sampleAuditLog()));

        AuditLogResponseDTO response =
                service.fetchByLogId(1L);

        assertEquals("CREATE", response.getAction());
        assertEquals(1L, response.getUser().getUserId());
    }

    @Test
    void fetchByAction_success() {

        when(auditLogRepository.findByAction("CREATE"))
                .thenReturn(List.of(sampleAuditLog()));

        List<AuditLogResponseDTO> result =
                service.fetchByAction("CREATE");

        assertEquals(1, result.size());
    }
}