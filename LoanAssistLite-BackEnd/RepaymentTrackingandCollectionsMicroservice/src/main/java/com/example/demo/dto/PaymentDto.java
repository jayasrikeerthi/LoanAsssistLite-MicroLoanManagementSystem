package com.example.demo.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.example.demo.enumm.PaymentStatus;
import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class PaymentDto {

    private Long paymentID;
    private Long loanID;
    private BigDecimal amount;
    private String paidBy;
    private LocalDateTime paidAt;
    private String method;
    private String reference;
    private String appliedToJSON;
    private PaymentStatus status;

    private LoanResponseDTO loanDetails;
    private ApplicationDTO applicationDetails;
    private ProductDTO productDetails;
    private ApplicantDTO applicantDetails;
    public PaymentDto() {}

	public Long getPaymentID() {
		return paymentID;
	}

	public void setPaymentID(Long paymentID) {
		this.paymentID = paymentID;
	}

	public Long getLoanID() {
		return loanID;
	}

	public void setLoanID(Long loanID) {
		this.loanID = loanID;
	}

	public BigDecimal getAmount() {
		return amount;
	}

	public void setAmount(BigDecimal amount) {
		this.amount = amount;
	}

	public String getPaidBy() {
		return paidBy;
	}

	public void setPaidBy(String paidBy) {
		this.paidBy = paidBy;
	}

	public LocalDateTime getPaidAt() {
		return paidAt;
	}

	public void setPaidAt(LocalDateTime paidAt) {
		this.paidAt = paidAt;
	}

	public String getMethod() {
		return method;
	}

	public void setMethod(String method) {
		this.method = method;
	}

	public String getReference() {
		return reference;
	}

	public void setReference(String reference) {
		this.reference = reference;
	}

	public String getAppliedToJSON() {
		return appliedToJSON;
	}

	public void setAppliedToJSON(String appliedToJSON) {
		this.appliedToJSON = appliedToJSON;
	}

	public PaymentStatus getStatus() {
		return status;
	}

	public void setStatus(PaymentStatus status) {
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
	

    
    // getters & setters (NO constructor usage needed)
}