package com.example.demo.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import com.example.demo.enumm.DelinquencyStatus;

import jakarta.persistence.*;

@Entity
@Table(name = "delinquency_record")
public class DelinquencyRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long delinquencyID;

    private Long loanID;

    private Integer daysPastDue;

    private BigDecimal outstandingAmount;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Enumerated(EnumType.STRING)
    private DelinquencyStatus status;

    public DelinquencyRecord() {}

    public DelinquencyRecord(
            Long loanID,
            Integer daysPastDue,
            BigDecimal outstandingAmount,
            DelinquencyStatus status) {

        this.loanID = loanID;
        this.daysPastDue = daysPastDue;
        this.outstandingAmount = outstandingAmount;
        this.status = status;
    }

    // ✅ getters & setters (NO setter for createdAt is recommended)

    public Long getDelinquencyID() {
        return delinquencyID;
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

    public DelinquencyStatus getStatus() {
        return status;
    }

    public void setStatus(DelinquencyStatus status) {
        this.status = status;
    }
}