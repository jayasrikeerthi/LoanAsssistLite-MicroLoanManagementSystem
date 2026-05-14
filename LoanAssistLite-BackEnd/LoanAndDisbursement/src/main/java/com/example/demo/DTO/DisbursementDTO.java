package com.example.demo.DTO;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class DisbursementDTO
{
	private Long disbursementId;   
    private Long loanId;           
    private BigDecimal amount;     
    private String disbursedBy;    
    private LocalDateTime disbursedAt; 
    private String method;         
    private String reference;
    
	public Long getDisbursementId() {
		return disbursementId;
	}
	public void setDisbursementId(Long disbursementId) {
		this.disbursementId = disbursementId;
	}
	public Long getLoanId() {
		return loanId;
	}
	public void setLoanId(Long loanId) {
		this.loanId = loanId;
	}
	public BigDecimal getAmount() {
		return amount;
	}
	public void setAmount(BigDecimal amount) {
		this.amount = amount;
	}
	public String getDisbursedBy() {
		return disbursedBy;
	}
	public void setDisbursedBy(String disbursedBy) {
		this.disbursedBy = disbursedBy;
	}
	public LocalDateTime getDisbursedAt() {
		return disbursedAt;
	}
	public void setDisbursedAt(LocalDateTime disbursedAt) {
		this.disbursedAt = disbursedAt;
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
    
}
