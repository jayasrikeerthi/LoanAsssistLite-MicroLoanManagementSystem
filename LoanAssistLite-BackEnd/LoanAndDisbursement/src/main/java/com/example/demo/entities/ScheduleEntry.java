package com.example.demo.entities;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.example.demo.entities.enums.ScheduleStatus;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class ScheduleEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long scheduleId;

    @ManyToOne
    @JoinColumn(name = "loan_id", nullable = false)
    private Loan loan;
    private LocalDate dueDate;
    private BigDecimal principalDue;
    private BigDecimal interestDue;
    private BigDecimal feesDue;
    private BigDecimal totalDue;
    private BigDecimal paidAmount;
    
    @Enumerated(EnumType.STRING)
    private ScheduleStatus status;

    //  No-args constructor (required by JPA)
    public ScheduleEntry() {}

	public ScheduleEntry(Long scheduleId, Loan loan, LocalDate dueDate, BigDecimal principalDue, BigDecimal interestDue,
			BigDecimal feesDue, BigDecimal totalDue, BigDecimal paidAmount, ScheduleStatus status) {
		super();
		this.scheduleId = scheduleId;
		this.loan = loan;
		this.dueDate = dueDate;
		this.principalDue = principalDue;
		this.interestDue = interestDue;
		this.feesDue = feesDue;
		this.totalDue = totalDue;
		this.paidAmount = paidAmount;
		this.status = status;
	}

	public Long getScheduleId() {
		return scheduleId;
	}

	public void setScheduleId(Long scheduleId) {
		this.scheduleId = scheduleId;
	}

	public Loan getLoan() {
		return loan;
	}

	public void setLoan(Loan loan) {
		this.loan = loan;
	}

	public LocalDate getDueDate() {
		return dueDate;
	}

	public void setDueDate(LocalDate dueDate) {
		this.dueDate = dueDate;
	}

	public BigDecimal getPrincipalDue() {
		return principalDue;
	}

	public void setPrincipalDue(BigDecimal principalDue) {
		this.principalDue = principalDue;
	}

	public BigDecimal getInterestDue() {
		return interestDue;
	}

	public void setInterestDue(BigDecimal interestDue) {
		this.interestDue = interestDue;
	}

	public BigDecimal getFeesDue() {
		return feesDue;
	}

	public void setFeesDue(BigDecimal feesDue) {
		this.feesDue = feesDue;
	}

	public BigDecimal getTotalDue() {
		return totalDue;
	}

	public void setTotalDue(BigDecimal totalDue) {
		this.totalDue = totalDue;
	}

	public BigDecimal getPaidAmount() {
		return paidAmount;
	}

	public void setPaidAmount(BigDecimal paidAmount) {
		this.paidAmount = paidAmount;
	}

	public ScheduleStatus getStatus() {
		return status;
	}

	public void setStatus(ScheduleStatus status) {
		this.status = status;
	}

	@Override
	public String toString() {
		return "ScheduleEntry [scheduleId=" + scheduleId + ", loan=" + loan + ", dueDate=" + dueDate + ", principalDue="
				+ principalDue + ", interestDue=" + interestDue + ", feesDue=" + feesDue + ", totalDue=" + totalDue
				+ ", paidAmount=" + paidAmount + ", status=" + status + "]";
	}
}
    
    