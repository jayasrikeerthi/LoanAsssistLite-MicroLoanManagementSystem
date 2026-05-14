package com.example.demo.serviceImpl;

import com.example.demo.dto.CollectionActionDto;
import com.example.demo.entity.CollectionAction;
import com.example.demo.repository.CollectionActionRepository;
import com.example.demo.service.CollectionActionService;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

@Service
public class CollectionActionServiceImpl implements CollectionActionService {

    private final CollectionActionRepository repository;

    public CollectionActionServiceImpl(CollectionActionRepository repository) {
        this.repository = repository;
    }

    @Override
    public CollectionActionDto createAction(CollectionActionDto dto) {
        CollectionAction entity = toEntity(dto);
        CollectionAction saved = repository.save(entity);
        return toDto(saved);
    }

    @Override
    public CollectionActionDto updateAction(Long actionID, CollectionActionDto dto) {
        CollectionAction existing = repository.findById(actionID)
                .orElseThrow(() ->
                        new RuntimeException("Collection Action not found with id: " + actionID));

        existing.setLoanID(dto.getLoanID());
        existing.setPerformedBy(dto.getPerformedBy());
        existing.setActionType(dto.getActionType());
        existing.setNotes(dto.getNotes());
        existing.setPerformedAt(dto.getPerformedAt());
        existing.setOutcome(dto.getOutcome());

        CollectionAction updated = repository.save(existing);
        return toDto(updated);
    }

    @Override
    public CollectionActionDto getActionById(Long actionID) {
        CollectionAction action = repository.findById(actionID)
                .orElseThrow(() ->
                        new RuntimeException("Collection Action not found with id: " + actionID));
        return toDto(action);
    }

    @Override
    public List<CollectionActionDto> getActionsByLoanId(Long loanID) {
        return repository.findByLoanID(loanID)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<CollectionActionDto> getActionsByActionType(String actionType) {
        return repository.findByActionType(actionType)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteAction(Long actionID) {
        CollectionAction action = repository.findById(actionID)
                .orElseThrow(() ->
                        new RuntimeException("Collection Action not found with id: " + actionID));
        repository.delete(action);
    }

    /* =======================
       Mapper Methods
       ======================= */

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
        return dto;
    }
}