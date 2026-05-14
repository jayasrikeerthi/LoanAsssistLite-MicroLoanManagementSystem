package com.example.demo.serviceImpl;

import com.example.demo.dto.DelinquencyRecordDto;
import com.example.demo.entity.DelinquencyRecord;
import com.example.demo.repository.DelinquencyRecordRepository;
import com.example.demo.service.DelinquencyRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DelinquencyRecordServiceImpl implements DelinquencyRecordService {

    @Autowired
    private DelinquencyRecordRepository delinquencyRecordRepository;

    @Override
    public DelinquencyRecordDto createDelinquencyRecord(DelinquencyRecordDto delinquencyRecordDto) {
        DelinquencyRecord delinquencyRecord = new DelinquencyRecord(
                delinquencyRecordDto.getLoanID(),
                delinquencyRecordDto.getDaysPastDue(),
                delinquencyRecordDto.getOutstandingAmount(),
                delinquencyRecordDto.getCreatedAt(),
                delinquencyRecordDto.getStatus()
        );
        DelinquencyRecord savedRecord = delinquencyRecordRepository.save(delinquencyRecord);
        return convertToDto(savedRecord);
    }

    @Override
    public List<DelinquencyRecordDto> getDelinquencyRecordsByLoanId(Long loanId) {
        return delinquencyRecordRepository.findByLoanID(loanId).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public DelinquencyRecordDto getDelinquencyRecordById(Long delinquencyId) {
        DelinquencyRecord record = delinquencyRecordRepository.findById(delinquencyId).orElse(null);
        return record != null ? convertToDto(record) : null;
    }

    @Override
    public List<DelinquencyRecordDto> getAllDelinquencyRecords() {
        return delinquencyRecordRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    private DelinquencyRecordDto convertToDto(DelinquencyRecord delinquencyRecord) {
        return new DelinquencyRecordDto(
                delinquencyRecord.getDelinquencyID(),
                delinquencyRecord.getLoanID(),
                delinquencyRecord.getDaysPastDue(),
                delinquencyRecord.getOutstandingAmount(),
                delinquencyRecord.getCreatedAt(),
                delinquencyRecord.getStatus()
        );
    }
}