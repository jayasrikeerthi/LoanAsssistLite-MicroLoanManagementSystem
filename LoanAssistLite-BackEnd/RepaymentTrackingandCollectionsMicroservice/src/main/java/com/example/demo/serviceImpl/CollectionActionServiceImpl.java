package com.example.demo.serviceImpl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.CollectionActionDto;
import com.example.demo.dto.LoanApiResponseDTO;
import com.example.demo.dto.LoanWrapperDTO;
import com.example.demo.entity.CollectionAction;
import com.example.demo.repository.CollectionActionRepository;
import com.example.demo.service.CollectionActionService;
import com.example.demo.notification.NotificationPublisher;

@Service
public class CollectionActionServiceImpl implements CollectionActionService {

    private final CollectionActionRepository repository;
    private final RestTemplate restTemplate;
    private final NotificationPublisher notificationPublisher;

    private static final String LOAN_BY_ID_URL =
            "http://LOAN-SERVICE/loanAssistLite/loans/{loanId}";

    public CollectionActionServiceImpl(CollectionActionRepository repository,
                                       RestTemplate restTemplate,
                                       NotificationPublisher notificationPublisher) {
        this.repository = repository;
        this.restTemplate = restTemplate;
        this.notificationPublisher = notificationPublisher;
    }

    @Override
    @AuditableAction(action = "CREATE", resource = "COLLECTION")
    public CollectionActionDto createAction(CollectionActionDto dto) {
        CollectionAction entity = toEntity(dto);
        if (entity.getPerformedAt() == null) {
            entity.setPerformedAt(java.time.LocalDateTime.now());
        }
        CollectionAction saved = repository.save(entity);
        notificationPublisher.publish(null, saved.getActionID(),
                "New collection action created with ID: " + saved.getActionID() + " | Type: " + saved.getActionType(),
                "COLLECTION",
                saved.getPerformedAt());
        return toDto(saved);
    }

    @Override
    public List<CollectionActionDto> getAllActions() {
        return repository.findAll()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public CollectionActionDto getActionById(Long actionID) {
        return repository.findById(actionID)
                .map(this::toDto)
                .orElse(null);
    }

    @Override
    public List<CollectionActionDto> getActionsByLoanId(Long loanId) {
        return repository.findByLoanID(loanId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @AuditableAction(action = "UPDATE", resource = "COLLECTION")
    public CollectionActionDto updateAction(Long actionID, CollectionActionDto dto) {
        CollectionAction existing = repository.findById(actionID).orElse(null);
        if (existing == null) return null;
        existing.setLoanID(dto.getLoanID());
        existing.setPerformedBy(dto.getPerformedBy());
        existing.setActionType(dto.getActionType());
        existing.setNotes(dto.getNotes());
        existing.setPerformedAt(dto.getPerformedAt() != null ? dto.getPerformedAt() : existing.getPerformedAt());
        existing.setOutcome(dto.getOutcome());
        CollectionAction updated = repository.save(existing);
        notificationPublisher.publish(null, updated.getActionID(),
                "Collection action updated with ID: " + updated.getActionID() + " | Type: " + updated.getActionType(),
                "COLLECTION",
                updated.getPerformedAt());
        return toDto(updated);
    }

    @Override
    @AuditableAction(action = "DELETE", resource = "COLLECTION")
    public void deleteAction(Long actionID) {
        CollectionAction existing = repository.findById(actionID).orElse(null);
        repository.deleteById(actionID);
        notificationPublisher.publish(null, actionID,
                "Collection action deleted with ID: " + actionID,
                "COLLECTION",
                existing != null ? existing.getPerformedAt() : null);
    }

    private CollectionAction toEntity(CollectionActionDto dto) {
        CollectionAction entity = new CollectionAction();
        entity.setLoanID(dto.getLoanID());
        entity.setPerformedBy(dto.getPerformedBy());
        entity.setActionType(dto.getActionType());
        entity.setNotes(dto.getNotes());
        entity.setPerformedAt(dto.getPerformedAt());
        entity.setOutcome(dto.getOutcome());
        return entity;
    }

    private CollectionActionDto toDto(CollectionAction entity) {
        CollectionActionDto dto = new CollectionActionDto();
        dto.setActionID(entity.getActionID());
        dto.setLoanID(entity.getLoanID());
        dto.setPerformedBy(entity.getPerformedBy());
        dto.setActionType(entity.getActionType());
        dto.setNotes(entity.getNotes());
        dto.setPerformedAt(entity.getPerformedAt());
        dto.setOutcome(entity.getOutcome());

        enrichLoanDetails(dto);
        return dto;
    }

    private void enrichLoanDetails(CollectionActionDto dto) {

        if (dto.getLoanID() == null) return;

        try {
            LoanApiResponseDTO response =
                    restTemplate.getForObject(LOAN_BY_ID_URL, LoanApiResponseDTO.class, dto.getLoanID());

            if (response == null || response.getData() == null) return;

            LoanWrapperDTO wrapper = response.getData();
            dto.setLoanDetails(wrapper.getLoan());
            dto.setApplicationDetails(wrapper.getApplication());
            dto.setProductDetails(wrapper.getProduct());
            dto.setApplicantDetails(wrapper.getApplicant());
        } catch (Exception e) {
            dto.setLoanDetails(null);
            dto.setApplicationDetails(null);
            dto.setProductDetails(null);
            dto.setApplicantDetails(null);
        }
    }

    @Override
    public List<CollectionActionDto> getActionsByActionType(String actionType) {
        return repository.findByActionType(actionType)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }
}
