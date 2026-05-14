package com.example.demo.DTO;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.example.demo.entities.enums.ScheduleStatus;

public class ScheduleEntryDTO {

    private Long scheduleId;
    private Long loanId;        // ✅ flattened ID
    private LocalDate dueDate;
    private BigDecimal principalDue;
    private BigDecimal interestDue;
    private BigDecimal feesDue;
    private BigDecimal totalDue;
    private BigDecimal paidAmount;
    private ScheduleStatus status;
	public Long getScheduleId() {
		return scheduleId;
	}
	public void setScheduleId(Long scheduleId) {
		this.scheduleId = scheduleId;
	}
	public Long getLoanId() {
		return loanId;
	}
	public void setLoanId(Long loanId) {
		this.loanId = loanId;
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
    
    
}