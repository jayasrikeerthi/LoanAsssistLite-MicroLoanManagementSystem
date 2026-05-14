package com.example.demo.repository;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDateTime;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import com.example.demo.entities.Disbursement;
import com.example.demo.entities.Loan;

@DataJpaTest
class DisbursementRepoTest {

    @Autowired
    private DisbursementRepo disbursementRepo;

    @Autowired
    private LoanRepo loanRepo;

    @Test
    void existsByLoan_LoanId_ShouldReturnTrue_WhenDisbursementExists() {

        Loan loan = new Loan();
        loan.setApplicationID(1L);
        loan.setProductID(1L);
        loan.setStartDate(java.time.LocalDate.now());
        loan.setMaturityDate(java.time.LocalDate.now().plusMonths(12));

        Loan savedLoan = loanRepo.save(loan);

        Disbursement d = new Disbursement();
        d.setLoan(savedLoan);
        d.setAmount(null);
        d.setDisbursedAt(LocalDateTime.now());

        disbursementRepo.save(d);

        boolean exists =
                disbursementRepo.existsByLoan_LoanId(savedLoan.getLoanId());

        assertTrue(exists);
    }

    @Test
    void existsByLoan_LoanId_ShouldReturnFalse_WhenNoDisbursementExists() {

        Loan loan = new Loan();
        loan.setApplicationID(2L);
        loan.setProductID(2L);
        loan.setStartDate(java.time.LocalDate.now());
        loan.setMaturityDate(java.time.LocalDate.now().plusMonths(6));

        Loan savedLoan = loanRepo.save(loan);

        boolean exists =
                disbursementRepo.existsByLoan_LoanId(savedLoan.getLoanId());

        assertFalse(exists);
    }
}
