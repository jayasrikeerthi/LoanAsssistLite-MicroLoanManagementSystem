package com.example.demo.repository;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import com.example.demo.entities.Loan;
import com.example.demo.entities.ScheduleEntry;
import com.example.demo.entities.enums.ScheduleStatus;

@DataJpaTest
class ScheduleEntryRepoTest {

    @Autowired
    private ScheduleEntryRepo scheduleEntryRepo;

    @Autowired
    private LoanRepo loanRepo;

    @Test
    void existsByLoan_LoanId_ShouldReturnTrue_WhenScheduleExists() {

        Loan loan = new Loan();
        loan.setApplicationID(1L);
        loan.setProductID(1L);
        loan.setPrincipal(null);
        loan.setTermMonths(12);
        loan.setInterestRateAnnual(null);
        loan.setStartDate(LocalDate.now());
        loan.setMaturityDate(LocalDate.now().plusMonths(12));
        loan.setStatus(null);

        Loan savedLoan = loanRepo.save(loan);

        ScheduleEntry entry = new ScheduleEntry();
        entry.setLoan(savedLoan);
        entry.setDueDate(LocalDate.now().plusDays(30));
        entry.setStatus(ScheduleStatus.PENDING);

        scheduleEntryRepo.save(entry);

        boolean exists =
                scheduleEntryRepo.existsByLoan_LoanId(savedLoan.getLoanId());

        assertTrue(exists);
    }

    @Test
    void existsByLoan_LoanId_ShouldReturnFalse_WhenNoScheduleExists() {

        Loan loan = new Loan();
        loan.setApplicationID(2L);
        loan.setProductID(2L);
        loan.setStartDate(LocalDate.now());
        loan.setMaturityDate(LocalDate.now().plusMonths(6));

        Loan savedLoan = loanRepo.save(loan);

        boolean exists =
                scheduleEntryRepo.existsByLoan_LoanId(savedLoan.getLoanId());

        assertFalse(exists);
    }
}