package com.example.demo.serviceImpl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.dto.AuditLogDTO;
import com.example.demo.dto.AuditLogResponseDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.AuditLog;
import com.example.demo.entity.User;
import com.example.demo.repository.AuditLogRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.AuditLogService;

@Service
public class AuditLogServiceImpl implements AuditLogService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private UserRepository userRepository;

    /* =====================================================
       USER ENTITY → USER DTO (SAFE)
       ===================================================== */
    private UserDTO mapUserToDTO(User user) {

        UserDTO dto = new UserDTO();
        dto.setUserId(user.getUserId());
        dto.setName(user.getName());
        dto.setRole(user.getRole());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setStatus(user.getStatus());

        // ✅ never expose password
        dto.setPassword(null);

        return dto;
    }

    /* =====================================================
       AUDIT ENTITY → RESPONSE DTO
       ===================================================== */
    private AuditLogResponseDTO mapToResponseDTO(AuditLog auditLog) {

        AuditLogResponseDTO dto = new AuditLogResponseDTO();
        dto.setAuditId(auditLog.getAuditId());
        if (auditLog.getUser() != null) {
            dto.setUser(mapUserToDTO(auditLog.getUser()));
        }
        dto.setAction(auditLog.getAction());
        dto.setResource(auditLog.getResource());
        dto.setTimestamp(auditLog.getTimestamp());
        dto.setDetails(auditLog.getDetails());

        return dto;
    }

    /* =====================================================
       CREATE AUDIT LOG
       ===================================================== */
    @Override
    public AuditLogDTO createNewLog(AuditLogDTO dto) {

        // Gracefully resolve user — audit must always be saved even if userId is unknown
        User user = null;
        if (dto.getUserId() != null) {
            user = userRepository.findById(dto.getUserId()).orElse(null);
        }

        AuditLog entity = new AuditLog();
        entity.setUser(user);
        entity.setAction(dto.getAction());
        entity.setResource(dto.getResource());
        entity.setDetails(dto.getDetails());
        entity.setTimestamp(LocalDateTime.now());

        AuditLog saved = auditLogRepository.save(entity);

        AuditLogDTO response = new AuditLogDTO();
        response.setAuditId(saved.getAuditId());
        response.setUserId(saved.getUser().getUserId());
        response.setAction(saved.getAction());
        response.setResource(saved.getResource());
        response.setTimestamp(saved.getTimestamp());
        response.setDetails(saved.getDetails());

        return response;
    }

    /* =====================================================
       FETCH BY ID
       ===================================================== */
    @Override
    public AuditLogResponseDTO fetchByLogId(Long auditId) {

        AuditLog log = auditLogRepository.findById(auditId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Audit log not found with ID: " + auditId));

        return mapToResponseDTO(log);
    }

    /* =====================================================
       FETCH ALL
       ===================================================== */
    @Override
    public List<AuditLogResponseDTO> fetchAllLogs() {

        List<AuditLog> logs = auditLogRepository.findAll();
        List<AuditLogResponseDTO> response = new ArrayList<>();

        for (AuditLog log : logs) {
            response.add(mapToResponseDTO(log));
        }
        return response;
    }

    /* =====================================================
       FETCH BY USER ID
       ===================================================== */
    @Override
    public List<AuditLogResponseDTO> fetchByUserId(Long userId) {

        List<AuditLog> logs =
                auditLogRepository.findByUser_UserId(userId);

        List<AuditLogResponseDTO> response = new ArrayList<>();
        for (AuditLog log : logs) {
            response.add(mapToResponseDTO(log));
        }
        return response;
    }

    /* =====================================================
       FETCH BY ACTION
       ===================================================== */
    @Override
    public List<AuditLogResponseDTO> fetchByAction(String action) {

        List<AuditLog> logs =
                auditLogRepository.findByAction(action);

        List<AuditLogResponseDTO> response = new ArrayList<>();
        for (AuditLog log : logs) {
            response.add(mapToResponseDTO(log));
        }
        return response;
    }

}