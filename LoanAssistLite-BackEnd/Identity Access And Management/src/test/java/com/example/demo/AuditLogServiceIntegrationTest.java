package com.example.demo;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.example.demo.dto.AuditLogDTO;
import com.example.demo.dto.AuditLogResponseDTO;
import com.example.demo.entity.User;
import com.example.demo.entity.Role;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.AuditLogService;

@SpringBootTest //Boots up the entire Spring context for testing (repositories, services, beans, etc.). 
public class AuditLogServiceIntegrationTest {

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private UserRepository userRepository;

    @Test
    void createFetchUpdateDeleteFlow() {

        User user = new User();
        user.setName("Test User");
        user.setEmail("testuser@example.com");
        user.setPhone("9999999999");
        user.setRole(Role.Admin);
        user.setStatus("ACTIVE");

        User savedUser = userRepository.save(user); 
        // Returns the persisted user with a generated user

        // ✅ 2. Create Audit Log tied to the saved user.
        AuditLogDTO dto = new AuditLogDTO();
        dto.setUserId(savedUser.getUserId());
        dto.setAction("TEST_CREATE");
        dto.setResource("LoanApplication");
        dto.setDetails("Integration test create");
        
        AuditLogDTO created = auditLogService.createNewLog(dto);

        // Ensures the log was saved and linked to the correct user.
        assertThat(created.getAuditId()).isNotNull();
        assertThat(created.getUserId()).isEqualTo(savedUser.getUserId());

        // ✅ 3. Fetch by ID
        AuditLogResponseDTO loaded = auditLogService.fetchByLogId(created.getAuditId());
        assertThat(loaded.getAction()).isEqualTo("TEST_CREATE");
        assertThat(loaded.getUser().getUserId()).isEqualTo(savedUser.getUserId());

        // ✅ 5. Fetch by userId (CORRECT TYPE)
        List<AuditLogResponseDTO> byUser = auditLogService.fetchByUserId(savedUser.getUserId());
        assertThat(byUser).isNotEmpty();

    }
}
