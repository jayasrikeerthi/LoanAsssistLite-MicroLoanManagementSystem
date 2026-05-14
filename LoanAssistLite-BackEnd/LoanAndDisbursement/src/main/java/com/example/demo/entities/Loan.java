package com.example.demo.entities;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.example.demo.entities.enums.LoanStatus;

import jakarta.persistence.*;

@Entity
@Table(name = "loan")
public class Loan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    
    private Long loanId;
    private Long applicationID;
    private Long productID;
    private BigDecimal principal;
    private Integer termMonths;
    private BigDecimal interestRateAnnual;
    private LocalDate startDate;
    private LocalDate maturityDate;
    
    @Enumerated(EnumType.STRING)
    private LoanStatus status;

    public Loan() {}
	public Loan(Long loanId, Long applicationID, Long productID, BigDecimal principal, Integer termMonths,
			BigDecimal interestRateAnnual, LocalDate startDate, LocalDate maturityDate, LoanStatus status) {
		super();
		this.loanId = loanId;
		this.applicationID = applicationID;
		this.productID = productID;
		this.principal = principal;
		this.termMonths = termMonths;
		this.interestRateAnnual = interestRateAnnual;
		this.startDate = startDate;
		this.maturityDate = maturityDate;
		this.status = status;
	}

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

	@Override
	public String toString() {
		return "Loan [loanId=" + loanId + ", applicationID=" + applicationID + ", productID=" + productID
				+ ", principal=" + principal + ", termMonths=" + termMonths + ", interestRateAnnual="
				+ interestRateAnnual + ", startDate=" + startDate + ", maturityDate=" + maturityDate + ", status="
				+ status + "]";
	}
    
}