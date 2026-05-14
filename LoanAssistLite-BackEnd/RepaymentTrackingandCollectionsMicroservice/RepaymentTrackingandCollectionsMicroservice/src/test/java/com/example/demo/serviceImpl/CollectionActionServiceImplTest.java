package com.example.demo.serviceImpl;

import com.example.demo.dto.CollectionActionDto;
import com.example.demo.entity.CollectionAction;
import com.example.demo.repository.CollectionActionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CollectionActionServiceImplTest {

    @Mock
    private CollectionActionRepository repository;

    @InjectMocks
    private CollectionActionServiceImpl service;

    @Test
    void testCreateAction() {
        CollectionActionDto dto = new CollectionActionDto();
        dto.setLoanID(1L);
        dto.setActionType("Recovery");
        dto.setPerformedAt(java.time.LocalDateTime.now());
        dto.setOutcome("Pending");

        CollectionAction entity = new CollectionAction();
        entity.setActionID(1L);
        entity.setLoanID(1L);
        entity.setActionType("Recovery");
        entity.setPerformedAt(java.time.LocalDateTime.now());
        entity.setOutcome("Pending");

        when(repository.save(any(CollectionAction.class))).thenReturn(entity);

        CollectionActionDto result = service.createAction(dto);
        assertThat(result).isNotNull();
        assertThat(result.getActionID()).isEqualTo(1L);
        assertThat(result.getLoanID()).isEqualTo(1L);
    }

    @Test
    void testGetActionById() {
        CollectionAction entity = new CollectionAction();
        entity.setActionID(1L);
        entity.setLoanID(1L);
        entity.setActionType("Recovery");
        entity.setPerformedAt(java.time.LocalDateTime.now());
        entity.setOutcome("Pending");

        when(repository.findById(1L)).thenReturn(Optional.of(entity));

        CollectionActionDto result = service.getActionById(1L);
        assertThat(result).isNotNull();
        assertThat(result.getActionID()).isEqualTo(1L);
    }

    @Test
    void testGetActionsByLoanId() {
        CollectionAction entity = new CollectionAction();
        entity.setActionID(1L);
        entity.setLoanID(1L);
        entity.setActionType("Recovery");
        entity.setPerformedAt(java.time.LocalDateTime.now());
        entity.setOutcome("Pending");

        when(repository.findByLoanID(1L)).thenReturn(Arrays.asList(entity));

        List<CollectionActionDto> result = service.getActionsByLoanId(1L);
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getLoanID()).isEqualTo(1L);
    }

}
