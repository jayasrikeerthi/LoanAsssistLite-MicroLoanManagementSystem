package com.example.demo.DTO;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.example.demo.entities.enums.LoanStatus;

public class LoanDTO {
    private Long loanId;
    private Long applicationID;
    private Long productID;
    private BigDecimal principal;
    private Integer termMonths;
    private BigDecimal interestRateAnnual;
    private LocalDate startDate;
    private LocalDate maturityDate;
    private LoanStatus status;
	public Long getLoanId() {
		return loanId;
	}
	public void setLoanId(Long loanId) {
		this.loanId = loanId;
	}
	public Long getApplicationID() {
		return applicationID;
	}
	public void setApplicationID(Long applicationID) {
		this.applicationID = applicationID;
	}
	public Long getProductID() {
		return productID;
	}
	public void setProductID(Long productID) {
		this.productID = productID;
	}
	public BigDecimal getPrincipal() {
		return principal;
	}
	public void setPrincipal(BigDecimal principal) {
		this.principal = principal;
	}
	public Integer getTermMonths() {
		return termMonths;
	}
	public void setTermMonths(Integer termMonths) {
		this.termMonths = termMonths;
	}
	public BigDecimal getInterestRateAnnual() {
		return interestRateAnnual;
	}
	public void setInterestRateAnnual(BigDecimal interestRateAnnual) {
		this.interestRateAnnual = interestRateAnnual;
	}
	public LocalDate getStartDate() {
		return startDate;
	}
	public void setStartDate(LocalDate startDate) {
		this.startDate = startDate;
	}
	public LocalDate getMaturityDate() {
		return maturityDate;
	}
	public void setMaturityDate(LocalDate maturityDate) {
		this.maturityDate = maturityDate;
	}
	public LoanStatus getStatus() {
		return status;
	}
	public void setStatus(LoanStatus status) {
		this.status = status;
	}
    
    
    
   }