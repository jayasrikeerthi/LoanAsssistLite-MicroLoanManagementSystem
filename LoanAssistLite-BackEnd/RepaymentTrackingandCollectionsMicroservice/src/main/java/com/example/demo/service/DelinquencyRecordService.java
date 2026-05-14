package com.example.demo.service;

import com.example.demo.dto.DelinquencyRecordDto;
import java.util.List;

public interface DelinquencyRecordService {

    // ✅ CREATE
    DelinquencyRecordDto createDelinquencyRecord(DelinquencyRecordDto dto);

    // ✅ READ BY LOAN ID
    List<DelinquencyRecordDto> getDelinquencyRecordsByLoanId(Long loanID);

    // ✅ READ BY ID
    DelinquencyRecordDto getDelinquencyRecordById(Long delinquencyID);

    // ✅ READ ALL
    List<DelinquencyRecordDto> getAllDelinquencyRecords();

    // ✅ UPDATE  ✅ ✅ ADD THIS
    DelinquencyRecordDto updateDelinquencyRecord(
            Long delinquencyID,
            DelinquencyRecordDto dto
    );

    // ✅ DELETE  ✅ ✅ ADD THIS
    void deleteDelinquencyRecord(Long delinquencyID);
}