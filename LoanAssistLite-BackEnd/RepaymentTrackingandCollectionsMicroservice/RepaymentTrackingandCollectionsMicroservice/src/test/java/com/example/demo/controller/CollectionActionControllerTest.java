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
import static org.mockito.Mockito.eq;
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
        dto.setPerformedAt(java.time.LocalDateTime.now());
        dto.setOutcome("Pending");

        when(service.createAction(any(CollectionActionDto.class))).thenReturn(dto);

        mockMvc.perform(post("/api/collection-actions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.actionID").value(1L));
    }

    @Test
    void testGetActionById() throws Exception {
        CollectionActionDto dto = new CollectionActionDto();
        dto.setActionID(1L);
        dto.setLoanID(1L);
        dto.setActionType("Recovery");
        dto.setPerformedAt(java.time.LocalDateTime.now());
        dto.setOutcome("Pending");

        when(service.getActionById(1L)).thenReturn(dto);

        mockMvc.perform(get("/api/collection-actions/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.actionID").value(1L));
    }

    @Test
    void testGetActionsByLoanId() throws Exception {
        CollectionActionDto dto = new CollectionActionDto();
        dto.setActionID(1L);
        dto.setLoanID(1L);
        dto.setActionType("Recovery");
        dto.setPerformedAt(java.time.LocalDateTime.now());
        dto.setOutcome("Pending");

        List<CollectionActionDto> list = Arrays.asList(dto);
        when(service.getActionsByLoanId(1L)).thenReturn(list);

        mockMvc.perform(get("/api/collection-actions/loan/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].actionID").value(1L));
    }

    @Test
    void testUpdateAction() throws Exception {
        CollectionActionDto dto = new CollectionActionDto();
        dto.setActionID(1L);
        dto.setLoanID(1L);
        dto.setActionType("Recovery");
        dto.setPerformedAt(java.time.LocalDateTime.now());
        dto.setOutcome("Completed");

        when(service.updateAction(eq(1L), any(CollectionActionDto.class))).thenReturn(dto);

        mockMvc.perform(put("/api/collection-actions/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.outcome").value("Completed"));
    }

    @Test
    void testDeleteAction() throws Exception {
        mockMvc.perform(delete("/api/collection-actions/1"))
                .andExpect(status().isNoContent());
    }
}