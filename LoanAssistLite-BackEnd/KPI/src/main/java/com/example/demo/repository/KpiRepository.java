package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entities.KPI;
import java.util.List;

@Repository
public interface KpiRepository extends JpaRepository<KPI, Long> {
    List<KPI> findByScopeIgnoreCase(String scope);
    List<KPI> findByReportingPeriod(String reportingPeriod);
    List<KPI> findByScopeIgnoreCaseAndReportingPeriod(String scope, String reportingPeriod);
}
