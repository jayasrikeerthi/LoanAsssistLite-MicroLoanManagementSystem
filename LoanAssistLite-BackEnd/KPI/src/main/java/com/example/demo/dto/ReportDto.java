package com.example.demo.dto;

import com.example.demo.entities.Report.ReportScope;
import java.time.LocalDateTime;



public class ReportDto {
    private Long reportId;
    private ReportScope scope;
    private String parametersJSON;
    private Long generatedBy;
    private LocalDateTime generatedAt;
    private String reportURI;
    private String reportingPeriod;

    public ReportDto() {}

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
    
    
}
