package com.example.demo.service;

import com.example.demo.dto.CollectionActionDto;
import java.util.List;

public interface CollectionActionService {

    CollectionActionDto createAction(CollectionActionDto dto);

    List<CollectionActionDto> getAllActions();

    CollectionActionDto getActionById(Long actionID);

    // ✅ EXACT NAME (IMPORTANT)
    List<CollectionActionDto> getActionsByLoanId(Long loanId);

    List<CollectionActionDto> getActionsByActionType(String actionType);

    CollectionActionDto updateAction(Long actionID, CollectionActionDto dto);

    void deleteAction(Long actionID);
}