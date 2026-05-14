package com.example.demo.repositoryTest;

import static org.junit.jupiter.api.Assertions.*;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import com.example.demo.entity.AuditLog;
import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.repository.AuditLogRepository;
import com.example.demo.repository.UserRepository;

@DataJpaTest //  → Boots up only JPA components (repositories, entity manager, etc.) with an in-memory database (usually H2).
class AuditLogRepositoryTest {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private UserRepository userRepository;
    
    // This test verifies that auditLogRepository.findByAction("CREATE") correctly returns logs with the given action.
    @Test
    void findByAction_success() {

        User user = new User();
        user.setName("Auditor");
        user.setEmail("audit_action@test.com"); // ✅ unique
        user.setPassword("admin123");
        user.setPhone("9999999999");
        user.setRole(Role.Auditor);
        user.setStatus("ACTIVE");

        user = userRepository.save(user);

        AuditLog log = new AuditLog();
        log.setUser(user);
        log.setAction("CREATE");
        log.setResource("Loan");
        log.setDetails("Created loan");
        log.setTimestamp(LocalDateTime.now());

        auditLogRepository.save(log);

        List<AuditLog> result =
                auditLogRepository.findByAction("CREATE");

        assertFalse(result.isEmpty());
        assertEquals("CREATE", result.get(0).getAction());
    }
}