package com.example.demo.dto;

import java.time.LocalDateTime;

public class UnderwritingChecklistDTO {

    private Long checklistId;
    private Long applicationId;
    private String item;
    private String status;
    private Long reviewedBy;
    private LocalDateTime reviewedAt;
    private String notes;
	public Long getChecklistId() {
		return checklistId;
	}
	public void setChecklistId(Long checklistId) {
		this.checklistId = checklistId;
	}
	public Long getApplicationId() {
		return applicationId;
	}
	public void setApplicationId(Long applicationId) {
		this.applicationId = applicationId;
	}
	public String getItem() {
		return item;
	}
	public void setItem(String item) {
		this.item = item;
	}
	public String getStatus() {
		return status;
	}
	public void setStatus(String status) {
		this.status = status;
	}
	public Long getReviewedBy() {
		return reviewedBy;
	}
	public void setReviewedBy(Long reviewedBy) {
		this.reviewedBy = reviewedBy;
	}
	public LocalDateTime getReviewedAt() {
		return reviewedAt;
	}
	public void setReviewedAt(LocalDateTime reviewedAt) {
		this.reviewedAt = reviewedAt;
	}
	public String getNotes() {
		return notes;
	}
	public void setNotes(String notes) {
		this.notes = notes;
	}

    
    // getters & setters
}
