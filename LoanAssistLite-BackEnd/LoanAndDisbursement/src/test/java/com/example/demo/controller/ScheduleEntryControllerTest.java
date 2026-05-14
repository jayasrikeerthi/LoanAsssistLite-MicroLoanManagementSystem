package com.example.demo.controller;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.example.demo.DTO.ScheduleEntryDTO;
import com.example.demo.DTO.ScheduleEntryResponseDTO;
import com.example.demo.entities.enums.ScheduleStatus;
import com.example.demo.service.ScheduleEntryService;
import com.fasterxml.jackson.databind.ObjectMapper;

@WebMvcTest(ScheduleEntryController.class)
class ScheduleEntryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ScheduleEntryService scheduleEntryService;

    private ScheduleEntryDTO buildDto() {
        ScheduleEntryDTO dto = new ScheduleEntryDTO();
        dto.setScheduleId(1L);
        dto.setLoanId(1L);
        dto.setDueDate(LocalDate.now().plusDays(30));
        dto.setPrincipalDue(BigDecimal.valueOf(1000));
        dto.setInterestDue(BigDecimal.valueOf(50));
        dto.setFeesDue(BigDecimal.valueOf(10));
        dto.setTotalDue(BigDecimal.valueOf(1060));
        dto.setPaidAmount(BigDecimal.ZERO);
        dto.setStatus(ScheduleStatus.PENDING);
        return dto;
    }

    private ScheduleEntryResponseDTO buildResponse() {
        ScheduleEntryResponseDTO response = new ScheduleEntryResponseDTO();
        response.setSchedule(buildDto());
        return response;
    }

    /* ============================
       CREATE SCHEDULE (POST → only message)
       ============================ */
    @Test
    void createSchedule_ShouldReturnCreated() throws Exception {

        when(scheduleEntryService.createSchedule(any()))
                .thenReturn(buildDto());

        mockMvc.perform(post("/loanAssistLite/schedules/new")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(buildDto())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message")
                        .value("Schedule entry created successfully"));
    }

    /* ============================
       FETCH BY ID
       ============================ */
    @Test
    void getScheduleById_ShouldReturnOk() throws Exception {

        when(scheduleEntryService.getScheduleById(1L))
                .thenReturn(buildResponse());

        mockMvc.perform(get("/loanAssistLite/schedules/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Schedule entry fetched successfully"))
                .andExpect(jsonPath("$.data.schedule.scheduleId").value(1));
    }

    /* ============================
       FETCH ALL
       ============================ */
    @Test
    void getAllSchedules_ShouldReturnOk() throws Exception {

        when(scheduleEntryService.getAllSchedules())
                .thenReturn(List.of(buildResponse()));

        mockMvc.perform(get("/loanAssistLite/schedules/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("All schedules fetched successfully"))
                .andExpect(jsonPath("$.data[0].schedule.scheduleId").value(1));
    }

    /* ============================
       FETCH BY LOAN ID
       ============================ */
    @Test
    void getSchedulesByLoanId_ShouldReturnOk() throws Exception {

        when(scheduleEntryService.getSchedulesByLoanId(1L))
                .thenReturn(List.of(buildResponse()));

        mockMvc.perform(get("/loanAssistLite/schedules/loan/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].schedule.loanId").value(1));
    }

    /* ============================
       UPDATE SCHEDULE
       ============================ */
    @Test
    void updateSchedule_ShouldReturnOk() throws Exception {

        when(scheduleEntryService.updateSchedule(eq(1L), any()))
                .thenReturn(buildDto());

        mockMvc.perform(put("/loanAssistLite/schedules/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(buildDto())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Schedule updated successfully with ID: 1"))
                .andExpect(jsonPath("$.data.scheduleId").value(1));
    }

    /* ============================
       DELETE SCHEDULE
       ============================ */
    @Test
    void deleteSchedule_ShouldReturnOk() throws Exception {

        mockMvc.perform(delete("/loanAssistLite/schedules/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Schedule entry deleted successfully with ID: 1"));
    }
}
