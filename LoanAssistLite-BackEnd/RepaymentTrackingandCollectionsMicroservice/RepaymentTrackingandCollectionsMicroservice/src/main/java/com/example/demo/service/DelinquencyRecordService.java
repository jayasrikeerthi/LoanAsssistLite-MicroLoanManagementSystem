package com.example.demo.service;

import com.example.demo.dto.DelinquencyRecordDto;
import java.util.List;

public interface DelinquencyRecordService {

    public DelinquencyRecordDto createDelinquencyRecord(DelinquencyRecordDto dto);

    public List<DelinquencyRecordDto> getDelinquencyRecordsByLoanId(Long loanID);

    public DelinquencyRecordDto getDelinquencyRecordById(Long delinquencyID);

    public List<DelinquencyRecordDto> getAllDelinquencyRecords();
}
