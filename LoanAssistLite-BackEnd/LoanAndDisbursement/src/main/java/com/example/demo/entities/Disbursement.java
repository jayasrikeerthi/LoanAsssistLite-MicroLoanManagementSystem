package com.example.demo.entities;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
@Entity
public class Disbursement
{
	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Long disbursementId;   // DisbursementID
	@ManyToOne
	@JoinColumn(name="loan_Id")
	private Loan loan;           // LoanID
    private BigDecimal amount;     // Amount
    private String disbursedBy;    // DisbursedBy (user/employee)
    private LocalDateTime disbursedAt; // DisbursedAt (timestamp)
    private String method;         // Method (Bank Transfer, Cash, UPI, etc.)
    private String reference;      // Reference (Transaction reference)
    
    public Disbursement() {}

	public Disbursement(Long disbursementId, Loan loan, BigDecimal amount, String disbursedBy,
			LocalDateTime disbursedAt, String method, String reference) {
		super();
		this.disbursementId = disbursementId;
		this.loan = loan;
		this.amount = amount;
		this.disbursedBy = disbursedBy;
		this.disbursedAt = disbursedAt;
		this.method = method;
		this.reference = reference;
	}

	public Long getDisbursementId() {
		return disbursementId;
	}

	public void setDisbursementId(Long disbursementId) {
		this.disbursementId = disbursementId;
	}

	public Loan getLoan() {
		return loan;
	}

	public void setLoan(Loan loan) {
		this.loan = loan;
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