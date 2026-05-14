package com.example.demo.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class DelinquencyRecordDto {

    private Long delinquencyID;
    private Long loanID;
    private Integer daysPastDue;
    private BigDecimal outstandingAmount;
    private LocalDateTime createdAt;
    private String status;

    public DelinquencyRecordDto() {
    }

    public DelinquencyRecordDto(Long delinquencyID, Long loanID, Integer daysPastDue,
                                 BigDecimal outstandingAmount, LocalDateTime createdAt, String status) {
        this.delinquencyID = delinquencyID;
        this.loanID = loanID;
        this.daysPastDue = daysPastDue;
        this.outstandingAmount = outstandingAmount;
        this.createdAt = createdAt;
        this.status = status;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
