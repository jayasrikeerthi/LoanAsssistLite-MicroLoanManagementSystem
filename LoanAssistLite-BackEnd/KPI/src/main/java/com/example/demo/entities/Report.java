package com.example.demo.entities;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Report {

    public enum ReportScope { PORTFOLIO, DELINQUENCY, DISBURSEMENT, COLLECTIONS }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long reportId;

    @Enumerated(EnumType.STRING)
    private ReportScope scope;

    @Column(columnDefinition = "TEXT")
    private String parametersJSON;

    private Long generatedBy;
    private LocalDateTime generatedAt;
    private String reportURI;
    /** e.g. 2026-W17, 2026-04, 2026-Q2 */
    private String reportingPeriod;

    public Long getReportId() {
		return reportId;
	}

	public void setReportId(Long reportId) {
		this.reportId = reportId;
	}

	public ReportScope getScope() {
		return scope;
	}

	public void setScope(ReportScope scope) {
		this.scope = scope;
	}

	public String getParametersJSON() {
		return parametersJSON;
	}

	public void setParametersJSON(String parametersJSON) {
		this.parametersJSON = parametersJSON;
	}

	public Long getGeneratedBy() {
		return generatedBy;
	}

	public void setGeneratedBy(Long generatedBy) {
		this.generatedBy = generatedBy;
	}

	public LocalDateTime getGeneratedAt() {
		return generatedAt;
	}

	public void setGeneratedAt(LocalDateTime generatedAt) {
		this.generatedAt = generatedAt;
	}

	public String getReportURI() {
		return reportURI;
	}

	public void setReportURI(String reportURI) {
		this.reportURI = reportURI;
	}

	public String getReportingPeriod() {
		return reportingPeriod;
	}

	public void setReportingPeriod(String reportingPeriod) {
		this.reportingPeriod = reportingPeriod;
	}

	public Report() {}


}
