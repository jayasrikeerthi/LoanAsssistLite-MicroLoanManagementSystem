package com.example.demo.serviceImpl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.dto.ExceptionDTO;
import com.example.demo.entities.ExceptionEntity;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ExceptionRepo;
import com.example.demo.service.ExceptionEntityService;

@Service
public class ExceptionServiceImpl implements ExceptionEntityService {

    @Autowired
    private ExceptionRepo repo;

    /* ================= MAPPER METHODS ================= */

    private ExceptionDTO toDTO(ExceptionEntity entity) {
        ExceptionDTO dto = new ExceptionDTO();
        dto.setExceptionId(entity.getExceptionId());
        dto.setExceptionCode(entity.getExceptionCode());
        dto.setExceptionMessage(entity.getExceptionMessage());
        dto.setSourceService(entity.getSourceService());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }

    private ExceptionEntity toEntity(ExceptionDTO dto) {
        ExceptionEntity entity = new ExceptionEntity();
        entity.setExceptionCode(dto.getExceptionCode());
        entity.setExceptionMessage(dto.getExceptionMessage());
        entity.setSourceService(dto.getSourceService());

        // ✅ createdAt must be set by server, not client
        entity.setCreatedAt(LocalDateTime.now());

        return entity;
    }

    private ExceptionEntity findOrThrow(Long id) {
        return repo.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Exception not found with ID: " + id));
    }

    /* ================= SERVICE METHODS ================= */

    @Override
    public ExceptionDTO createException(ExceptionDTO dto) {
        ExceptionEntity saved = repo.save(toEntity(dto));
        return toDTO(saved);
    }

    @Override
    public ExceptionDTO getExceptionById(Long id) {
        return toDTO(findOrThrow(id));
    }

    @Override
    public List<ExceptionDTO> getAllExceptions() {
        return repo.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ExceptionDTO updateException(Long id, ExceptionDTO dto) {

        ExceptionEntity existing = findOrThrow(id);

        existing.setExceptionCode(dto.getExceptionCode());
        existing.setExceptionMessage(dto.getExceptionMessage());
        existing.setSourceService(dto.getSourceService());

        ExceptionEntity updated = repo.save(existing);
        return toDTO(updated);
    }

    @Override
    public void deleteException(Long id) {
        repo.delete(findOrThrow(id));
    }
}