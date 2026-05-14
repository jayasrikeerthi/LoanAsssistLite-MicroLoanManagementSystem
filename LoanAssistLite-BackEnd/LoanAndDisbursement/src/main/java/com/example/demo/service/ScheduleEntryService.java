package com.example.demo.service;

import java.util.List;

import com.example.demo.DTO.ScheduleEntryDTO;
import com.example.demo.DTO.ScheduleEntryResponseDTO;

public interface ScheduleEntryService {

    // ✅ CREATE
    ScheduleEntryDTO createSchedule(ScheduleEntryDTO dto);

    // ✅ FETCH BY ID
    ScheduleEntryResponseDTO getScheduleById(Long id);

    // ✅ FETCH ALL (IMPORTANT – error fix)
    List<ScheduleEntryResponseDTO> getAllSchedules();

    // ✅ FETCH BY LOAN ID
    List<ScheduleEntryResponseDTO> getSchedulesByLoanId(Long loanId);

    // ✅ UPDATE
    ScheduleEntryDTO updateSchedule(Long id, ScheduleEntryDTO dto);

    // ✅ DELETE
    void deleteSchedule(Long id);
}