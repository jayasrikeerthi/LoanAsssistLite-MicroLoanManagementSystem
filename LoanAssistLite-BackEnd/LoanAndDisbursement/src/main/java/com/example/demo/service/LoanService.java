package com.example.demo.service;

import java.util.List;

import com.example.demo.DTO.LoanDTO;
import com.example.demo.DTO.LoanRequiredResponseDTO;

public interface LoanService {

    LoanDTO createLoan(LoanDTO dto);

    LoanRequiredResponseDTO fetchLoanById(Long loanId);

    List<LoanRequiredResponseDTO> fetchAllLoans();

    List<LoanRequiredResponseDTO> fetchByApplicationId(Long applicationId);

    List<LoanRequiredResponseDTO> fetchByProductId(Long productId);

    LoanDTO updateLoanStatus(Long loanId, String status);

    String deleteLoan(Long loanId);
    
    LoanDTO updateLoanAnyField(Long loanId, LoanDTO dto);
}
