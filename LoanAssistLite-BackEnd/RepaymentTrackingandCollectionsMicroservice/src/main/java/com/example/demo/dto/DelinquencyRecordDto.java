package com.example.demo.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.example.demo.enumm.DelinquencyStatus;
import com.fasterxml.jackson.annotation.JsonProperty;

public class DelinquencyRecordDto {

    private Long delinquencyID;
    private Long loanID;
    private Integer daysPastDue;
    private BigDecimal outstandingAmount;

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private LocalDateTime createdAt;
    private DelinquencyStatus status;

    private LoanResponseDTO loanDetails;
    private ApplicationDTO applicationDetails;
    private ProductDTO productDetails;
    
    private ApplicantDTO applicantDetails;

    // ✅ ONLY DEFAULT CONSTRUCTOR
    public DelinquencyRecordDto() {
    }

	public Long getDelinquencyID() {
		return delinquencyID;
	}

	public void setDelinquencyID(Long delinquencyID) {
		this.delinquencyID = delinquencyID;
	}

	public Long getLoanID() {
		return loanID;
	}

	public void setLoanID(Long loanID) {
		this.loanID = loanID;
	}

	public Integer getDaysPastDue() {
		return daysPastDue;
	}

	public void setDaysPastDue(Integer daysPastDue) {
		this.daysPastDue = daysPastDue;
	}

	public BigDecimal getOutstandingAmount() {
		return outstandingAmount;
	}

	public void setOutstandingAmount(BigDecimal outstandingAmount) {
		this.outstandingAmount = outstandingAmount;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public DelinquencyStatus getStatus() {
		return status;
	}

	public void setStatus(DelinquencyStatus status) {
		this.status = status;
	}

	public LoanResponseDTO getLoanDetails() {
		return loanDetails;
	}

	public void setLoanDetails(LoanResponseDTO loanDetails) {
		this.loanDetails = loanDetails;
	}

	public ApplicationDTO getApplicationDetails() {
		return applicationDetails;
	}

	public void setApplicationDetails(ApplicationDTO applicationDetails) {
		this.applicationDetails = applicationDetails;
	}

	public ProductDTO getProductDetails() {
		return productDetails;
	}

	public void setProductDetails(ProductDTO productDetails) {
		this.productDetails = productDetails;
	}

	public ApplicantDTO getApplicantDetails() {
		return applicantDetails;
	}

	public void setApplicantDetails(ApplicantDTO applicantDetails) {
		this.applicantDetails = applicantDetails;
	}

    // ✅ getters & setters
    
}