package com.example.demo.repository;

import com.example.demo.entities.Report;
import com.example.demo.entities.Report.ReportScope;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findByScope(ReportScope scope);
    List<Report> findByGeneratedBy(Long generatedBy);
    List<Report> findByReportingPeriod(String reportingPeriod);
    List<Report> findByScopeAndReportingPeriod(ReportScope scope, String reportingPeriod);
}
