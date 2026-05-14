package com.example.demo.serviceImpl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.DelinquencyRecordDto;
import com.example.demo.dto.LoanApiResponseDTO;
import com.example.demo.dto.LoanWrapperDTO;
import com.example.demo.entity.DelinquencyRecord;
import com.example.demo.enumm.DelinquencyStatus;
import com.example.demo.repository.DelinquencyRecordRepository;
import com.example.demo.service.DelinquencyRecordService;

@Service
public class DelinquencyRecordServiceImpl implements DelinquencyRecordService {

    @Autowired
    private DelinquencyRecordRepository delinquencyRecordRepository;

    @Autowired
    private RestTemplate restTemplate;

    private static final String LOAN_BY_ID_URL =
            "http://LOAN-SERVICE/loanAssistLite/loans/{loanId}";

    // ================= CREATE =================

    @Override
    @AuditableAction(action = "CREATE", resource = "DELINQUENCY")
    public DelinquencyRecordDto createDelinquencyRecord(DelinquencyRecordDto dto) {
   
       DelinquencyRecord entity = new DelinquencyRecord(
            dto.getLoanID(),
            dto.getDaysPastDue(),
            dto.getOutstandingAmount(),
            DelinquencyStatus.fromString(dto.getStatus().name())
        );


        entity.setStatus(DelinquencyStatus.fromString(dto.getStatus().name()));


        DelinquencyRecord saved = delinquencyRecordRepository.save(entity);
        return convertToDto(saved);

    }

    // ================= GET BY LOAN ID =================
    @Override
    public List<DelinquencyRecordDto> getDelinquencyRecordsByLoanId(Long loanId) {
        return delinquencyRecordRepository.findByLoanID(loanId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    // ================= GET BY ID =================
    @Override
    public DelinquencyRecordDto getDelinquencyRecordById(Long delinquencyId) {
        return delinquencyRecordRepository.findById(delinquencyId)
                .map(this::convertToDto)
                .orElse(null);
    }

    // ================= GET ALL =================
    @Override
    public List<DelinquencyRecordDto> getAllDelinquencyRecords() {
        return delinquencyRecordRepository.findAll()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    // ================= UPDATE =================
    @Override
    @AuditableAction(action = "UPDATE", resource = "DELINQUENCY")
    public DelinquencyRecordDto updateDelinquencyRecord(
            Long delinquencyId, DelinquencyRecordDto dto) {

        DelinquencyRecord existing = delinquencyRecordRepository.findById(delinquencyId)
                .orElseThrow(() ->
                        new RuntimeException("Delinquency record not found with ID: " + delinquencyId));

        existing.setDaysPastDue(dto.getDaysPastDue());
        existing.setOutstandingAmount(dto.getOutstandingAmount());
        existing.setStatus(DelinquencyStatus.fromString(dto.getStatus().name()));

        // ✅ createdAt untouched

        DelinquencyRecord updated = delinquencyRecordRepository.save(existing);
        return convertToDto(updated);
    }
    // ================= DELETE =================
    @Override
    @AuditableAction(action = "DELETE", resource = "DELINQUENCY")
    public void deleteDelinquencyRecord(Long delinquencyId) {

        if (!delinquencyRecordRepository.existsById(delinquencyId)) {
            throw new RuntimeException("Delinquency record not found with ID: " + delinquencyId);
        }

        delinquencyRecordRepository.deleteById(delinquencyId);
    }

    // ================= DTO MAPPER =================
    private DelinquencyRecordDto convertToDto(DelinquencyRecord entity) {

        DelinquencyRecordDto dto = new DelinquencyRecordDto();
        dto.setDelinquencyID(entity.getDelinquencyID());
        dto.setLoanID(entity.getLoanID());
        dto.setDaysPastDue(entity.getDaysPastDue());
        dto.setOutstandingAmount(entity.getOutstandingAmount());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setStatus(entity.getStatus());

        enrichLoanDetails(dto);
        return dto;
    }

    // ================= LOAN + APPLICATION + PRODUCT + APPLICANT =================
    private void enrichLoanDetails(DelinquencyRecordDto dto) {

        if (dto.getLoanID() == null) return;

        try {
            LoanApiResponseDTO response =
                    restTemplate.getForObject(LOAN_BY_ID_URL, LoanApiResponseDTO.class, dto.getLoanID());

            if (response == null || response.getData() == null) return;

            LoanWrapperDTO wrapper = response.getData();
            dto.setLoanDetails(wrapper.getLoan());
            dto.setApplicationDetails(wrapper.getApplication());
            dto.setProductDetails(wrapper.getProduct());
            dto.setApplicantDetails(wrapper.getApplicant());
        } catch (Exception e) {
            dto.setLoanDetails(null);
            dto.setApplicationDetails(null);
            dto.setProductDetails(null);
            dto.setApplicantDetails(null);
        }
    }
}
