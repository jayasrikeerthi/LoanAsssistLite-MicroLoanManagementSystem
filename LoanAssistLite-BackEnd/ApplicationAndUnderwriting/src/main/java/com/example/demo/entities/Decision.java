package com.example.demo.entities;

import java.time.LocalDate;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Decision {
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long decisionId; 
    private Long applicationId;  
    private Long decisionBy;   
    private String decisionType;  
    private LocalDate decisionDate; 
    @Column(columnDefinition="TEXT")
    private String conditions;
    @Column(columnDefinition="TEXT")
    private String notes;  

    public Decision() {}

	public Decision(Long decisionId, Long applicationId, Long decisionBy, String decisionType, LocalDate decisionDate,
			String conditions, String notes) {
		super();
		this.decisionId = decisionId;
		this.applicationId = applicationId;
		this.decisionBy = decisionBy;
		this.decisionType = decisionType;
		this.decisionDate = decisionDate;
		this.conditions = conditions;
		this.notes = notes;
	}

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

	@Override
	public String toString() {
		return "Decision [decisionId=" + decisionId + ", applicationId=" + applicationId + ", decisionBy=" + decisionBy
				+ ", decisionType=" + decisionType + ", decisionDate=" + decisionDate + ", conditions=" + conditions
				+ ", notes=" + notes + "]";
	}

}