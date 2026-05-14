package com.example.demo.controller;

import com.example.demo.dto.CollectionActionDto;
import com.example.demo.service.CollectionActionService;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(CollectionActionController.class)
class CollectionActionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CollectionActionService service;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testCreateAction() throws Exception {

        CollectionActionDto dto = new CollectionActionDto();
        dto.setActionID(1L);
        dto.setLoanID(1L);
        dto.setActionType("Recovery");
        dto.setOutcome("Pending");

        when(service.createAction(any(CollectionActionDto.class))).thenReturn(dto);

        mockMvc.perform(post("/loanAssistLite/api/collection-actions/createCollectionAction")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
            .andExpect(jsonPath("$.message").value("Collection action created successfully"));
    }

    @Test
    void testGetActionById() throws Exception {

        CollectionActionDto dto = new CollectionActionDto();
        dto.setActionID(1L);
        dto.setOutcome("Pending");

        when(service.getActionById(1L)).thenReturn(dto);

        mockMvc.perform(get("/loanAssistLite/api/collection-actions/fetchCollectionActionById/1"))
                .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.actionID").value(1L));
    }

    @Test
    void testGetActionsByLoanId() throws Exception {

        CollectionActionDto dto = new CollectionActionDto();
        dto.setActionID(1L);

        List<CollectionActionDto> list = Arrays.asList(dto);
        when(service.getActionsByLoanId(1L)).thenReturn(list);

        mockMvc.perform(get("/loanAssistLite/api/collection-actions/fetchCollectionActionsByLoanId/1"))
                .andExpect(status().isOk())
            .andExpect(jsonPath("$.data[0].actionID").value(1L));
    }

    @Test
    void testUpdateAction() throws Exception {

        CollectionActionDto dto = new CollectionActionDto();
        dto.setActionID(1L);
        dto.setOutcome("Completed");

        when(service.updateAction(eq(1L), any(CollectionActionDto.class))).thenReturn(dto);

        mockMvc.perform(put("/loanAssistLite/api/collection-actions/updateCollectionAction/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.outcome").value("Completed"));
    }

    @Test
    void testDeleteAction() throws Exception {

        mockMvc.perform(delete("/loanAssistLite/api/collection-actions/deleteCollectionAction/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Collection action deleted successfully with ID: 1"));
    }
}
