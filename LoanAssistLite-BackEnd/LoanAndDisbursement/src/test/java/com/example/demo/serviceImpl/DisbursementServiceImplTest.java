package com.example.demo.serviceImpl;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import com.example.demo.DTO.DisbursementDTO;
import com.example.demo.entities.Disbursement;
import com.example.demo.entities.Loan;
import com.example.demo.repository.DisbursementRepo;
import com.example.demo.repository.LoanRepo;

class DisbursementServiceImplTest {

    @InjectMocks
    private DisbursementServiceImpl disbursementService;

    @Mock
    private DisbursementRepo disbursementRepo;

    @Mock
    private LoanRepo loanRepo;

    public DisbursementServiceImplTest() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void createDisbursement_ShouldCreateSuccessfully() {

        Loan loan = new Loan();
        loan.setLoanId(1L);

        Disbursement disbursement = new Disbursement();
        disbursement.setDisbursementId(1L);
        disbursement.setLoan(loan);

        DisbursementDTO dto = new DisbursementDTO();
        dto.setLoanId(1L);

        when(loanRepo.findById(1L)).thenReturn(Optional.of(loan));
        when(disbursementRepo.save(org.mockito.ArgumentMatchers.any()))
                .thenReturn(disbursement);

        DisbursementDTO result =
                disbursementService.createDisbursement(dto);

        assertNotNull(result.getDisbursementId());
    }
}