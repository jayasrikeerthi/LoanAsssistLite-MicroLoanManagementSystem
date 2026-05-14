package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entities.Disbursement;

public interface DisbursementRepo extends JpaRepository<Disbursement, Long> {

    // ✅ For LOAN DELETE check
    boolean existsByLoan_LoanId(Long loanId);

    // ✅ For FETCH disbursements by loanId (THIS FIXES ERROR)
    List<Disbursement> findByLoan_LoanId(Long loanId);
}