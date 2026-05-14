package com.example.demo.entities;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDateTime;

@Entity
public class KPI {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long kpiId;
    private String name;
    private String definition;
    private Double target;
    private Double currentValue;
    private String reportingPeriod;
    /** Matches Report.ReportScope: PORTFOLIO, DELINQUENCY, DISBURSEMENT, COLLECTIONS */
    private String scope;
    private LocalDateTime lastUpdatedAt;
    // getters, setters, toString
    
    public KPI() {
    }
    
    public Long getKpiId() {
		return kpiId;
	}

	public void setKpiId(Long kpiId) {
		this.kpiId = kpiId;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getDefinition() {
		return definition;
	}

	public void setDefinition(String definition) {
		this.definition = definition;
	}

	public Double getTarget() {
		return target;
	}

	public void setTarget(Double target) {
		this.target = target;
	}

	public Double getCurrentValue() {
		return currentValue;
	}

	public void setCurrentValue(Double currentValue) {
		this.currentValue = currentValue;
	}

	public String getReportingPeriod() {
		return reportingPeriod;
	}

	public void setReportingPeriod(String reportingPeriod) {
		this.reportingPeriod = reportingPeriod;
	}

	public String getScope() {
		return scope;
	}

	public void setScope(String scope) {
		this.scope = scope;
	}

	public LocalDateTime getLastUpdatedAt() {
		return lastUpdatedAt;
	}

	public void setLastUpdatedAt(LocalDateTime lastUpdatedAt) {
		this.lastUpdatedAt = lastUpdatedAt;
	}

	public KPI(Long kpiId, String name, String definition, Double target,
            Double currentValue, String reportingPeriod) {
     this.kpiId = kpiId;
     this.name = name;
     this.definition = definition;
     this.target = target;
     this.currentValue = currentValue;
     this.reportingPeriod = reportingPeriod;
 }

}
