package com.example.demo.dto;

import java.time.LocalDate;

public class DecisionDTO {
    private Long decisionId;
    private Long applicationId;
    private Long decisionBy;
    private String decisionType;
    private LocalDate decisionDate;
    private String conditions;
    private String notes;

    public Long getDecisionId() {
        return decisionId;
    }

    public void setDecisionId(Long decisionId) {
        this.decisionId = decisionId;
    }

    public Long getApplicationId() {
        return applicationId;
    }

    public void setApplicationId(Long applicationId) {
        this.applicationId = applicationId;
    }

    public Long getDecisionBy() {
        return decisionBy;
    }

    public void setDecisionBy(Long decisionBy) {
        this.decisionBy = decisionBy;
    }

    public String getDecisionType() {
        return decisionType;
    }

    public void setDecisionType(String decisionType) {
        this.decisionType = decisionType;
    }

    public LocalDate getDecisionDate() {
        return decisionDate;
    }

    public void setDecisionDate(LocalDate decisionDate) {
        this.decisionDate = decisionDate;
    }

    public String getConditions() {
        return conditions;
    }

    public void setConditions(String conditions) {
        this.conditions = conditions;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
