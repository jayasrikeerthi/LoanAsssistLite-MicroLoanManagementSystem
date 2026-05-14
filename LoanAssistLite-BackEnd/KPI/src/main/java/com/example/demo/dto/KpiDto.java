package com.example.demo.dto;

import java.time.LocalDateTime;

public class KpiDto {
    private Long kpiId;
    private String name;
    private String definition;
    private Double target;
    private Double currentValue;
    private String reportingPeriod;
    /** PORTFOLIO | DELINQUENCY | DISBURSEMENT | COLLECTIONS */
    private String scope;
    private LocalDateTime lastUpdatedAt;
    /** Derived: currentValue <= target */
    private Boolean onTrack;

    // Getters and Setters
    public Long getKpiId() { return kpiId; }
    public void setKpiId(Long kpiId) { this.kpiId = kpiId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDefinition() { return definition; }
    public void setDefinition(String definition) { this.definition = definition; }

    public Double getTarget() { return target; }
    public void setTarget(Double target) { this.target = target; }

    public Double getCurrentValue() { return currentValue; }
    public void setCurrentValue(Double currentValue) { this.currentValue = currentValue; }

    public String getReportingPeriod() { return reportingPeriod; }
    public void setReportingPeriod(String reportingPeriod) { this.reportingPeriod = reportingPeriod; }

    public String getScope() { return scope; }
    public void setScope(String scope) { this.scope = scope; }

    public LocalDateTime getLastUpdatedAt() { return lastUpdatedAt; }
    public void setLastUpdatedAt(LocalDateTime lastUpdatedAt) { this.lastUpdatedAt = lastUpdatedAt; }

    public Boolean getOnTrack() { return onTrack; }
    public void setOnTrack(Boolean onTrack) { this.onTrack = onTrack; }
}

