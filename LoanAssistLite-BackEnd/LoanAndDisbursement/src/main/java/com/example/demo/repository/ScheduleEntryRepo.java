package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entities.ScheduleEntry;

public interface ScheduleEntryRepo extends JpaRepository<ScheduleEntry, Long> {

    //  For LOAN DELETE check
    boolean existsByLoan_LoanId(Long loanId);

    //  For FETCH schedules by loanId (THIS FIXES ERROR)
    List<ScheduleEntry> findByLoan_LoanId(Long loanId);
}
