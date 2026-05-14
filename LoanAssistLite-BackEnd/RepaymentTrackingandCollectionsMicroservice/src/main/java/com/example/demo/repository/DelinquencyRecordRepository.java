package com.example.demo.repository;

import com.example.demo.entity.DelinquencyRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DelinquencyRecordRepository extends JpaRepository<DelinquencyRecord, Long> {

    List<DelinquencyRecord> findByLoanID(Long loanID);

    List<DelinquencyRecord> findByStatus(String status);
}