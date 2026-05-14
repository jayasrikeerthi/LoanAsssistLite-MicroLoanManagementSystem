package com.example.demo.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import com.example.demo.entities.Loan;
import com.example.demo.entities.enums.LoanStatus;

@DataJpaTest
class LoanRepoTest {

    @Autowired
    private LoanRepo loanRepo;

    private Loan buildLoan() {
        Loan loan = new Loan();
        loan.setApplicationID(100L);
        loan.setProductID(200L);
        loan.setPrincipal(BigDecimal.valueOf(10000));
        loan.setTermMonths(24);
        loan.setInterestRateAnnual(BigDecimal.valueOf(6.5));
        loan.setStartDate(LocalDate.of(2026, 1, 1));
        loan.setMaturityDate(LocalDate.of(2028, 1, 1));
        loan.setStatus(LoanStatus.PENDING);
        return loan;
    }

    @Test
    void saveAndFindById_ShouldWork() {
        Loan saved = loanRepo.save(buildLoan());

        Optional<Loan> found = loanRepo.findById(saved.getLoanId());

        assertTrue(found.isPresent());
        assertEquals(100L, found.get().getApplicationID());
    }

    @Test
    void findAll_ShouldReturnAllSavedLoans() {
        loanRepo.save(buildLoan());
        loanRepo.save(buildLoan());

        assertEquals(2, loanRepo.findAll().size());
    }

    @Test
    void existsById_ShouldReturnTrueForSavedEntity() {
        Loan saved = loanRepo.save(buildLoan());

        assertTrue(loanRepo.existsById(saved.getLoanId()));
    }

    @Test
    void deleteById_ShouldRemoveEntity() {
        Loan saved = loanRepo.save(buildLoan());

        loanRepo.deleteById(saved.getLoanId());

        assertFalse(loanRepo.existsById(saved.getLoanId()));
    }
}
