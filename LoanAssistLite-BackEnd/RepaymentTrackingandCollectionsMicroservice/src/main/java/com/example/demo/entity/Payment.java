package com.example.demo.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.example.demo.enumm.PaymentStatus;

@Entity
@Table(name = "payment")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long paymentID;

    private Long loanID;
    private BigDecimal amount;
    private String paidBy;
    private LocalDateTime paidAt;
    private String method;
    private String reference;
    private String appliedToJSON;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status;

    // Constructors
    public Payment() {}

    public Payment(Long loanID,
                   BigDecimal amount,
                   String paidBy,
                   LocalDateTime paidAt,
                   String method,
                   String reference,
                   String appliedToJSON,
                   PaymentStatus status) {
        this.loanID = loanID;
        this.amount = amount;
        this.paidBy = paidBy;
        this.paidAt = paidAt;
        this.method = method;
        this.reference = reference;
        this.appliedToJSON = appliedToJSON;
        this.status = status;
    }

    // Getters and Setters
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
}