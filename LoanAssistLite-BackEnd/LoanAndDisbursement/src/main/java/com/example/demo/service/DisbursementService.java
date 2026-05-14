package com.example.demo.service;

import java.util.List;

import com.example.demo.DTO.DisbursementDTO;
import com.example.demo.DTO.DisbursementResponseDTO;

public interface DisbursementService {

    // ✅ CREATE
    DisbursementDTO createDisbursement(DisbursementDTO dto);

    // ✅ FETCH BY ID
    DisbursementResponseDTO getDisbursementById(Long id);

    // ✅ FETCH ALL (IMPORTANT – error fix)
    List<DisbursementResponseDTO> getAllDisbursements();

    // ✅ FETCH BY LOAN ID
    List<DisbursementResponseDTO> getDisbursementsByLoanId(Long loanId);

    // ✅ FETCH BY METHOD
    List<DisbursementResponseDTO> getDisbursementsByMethod(String method);

    // ✅ UPDATE
    DisbursementDTO updateDisbursement(Long id, DisbursementDTO dto);

    // ✅ DELETE
    void deleteDisbursement(Long id);
}
