package com.example.demo.service;

import com.example.demo.dto.CollectionActionDto;
import java.util.List;

public interface CollectionActionService {

    public CollectionActionDto createAction(CollectionActionDto dto);

    public CollectionActionDto updateAction(Long actionID, CollectionActionDto dto);

    public CollectionActionDto getActionById(Long actionID);

    public List<CollectionActionDto> getActionsByLoanId(Long loanID);

    public List<CollectionActionDto> getActionsByActionType(String actionType);

    public void deleteAction(Long actionID);
}