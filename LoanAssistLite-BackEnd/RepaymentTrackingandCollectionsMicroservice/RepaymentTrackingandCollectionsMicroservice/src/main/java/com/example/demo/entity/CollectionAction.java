package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "collection_action")
public class CollectionAction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long actionID;

    private Long loanID;
    private String performedBy;
    private String actionType; // Call/Visit/Notice
    private String notes;
    private LocalDateTime performedAt;
    private String outcome;

    // Constructors
    public CollectionAction() {}

    public CollectionAction(Long loanID, String performedBy, String actionType, String notes, LocalDateTime performedAt, String outcome) {
        this.loanID = loanID;
        this.performedBy = performedBy;
        this.actionType = actionType;
        this.notes = notes;
        this.performedAt = performedAt;
        this.outcome = outcome;
    }

    // Getters and Setters
    public Long getActionID() {
        return actionID;
    }

    public void setActionID(Long actionID) {
        this.actionID = actionID;
    }

    public Long getLoanID() {
        return loanID;
    }

    public void setLoanID(Long loanID) {
        this.loanID = loanID;
    }

    public String getPerformedBy() {
        return performedBy;
    }

    public void setPerformedBy(String performedBy) {
        this.performedBy = performedBy;
    }

    public String getActionType() {
        return actionType;
    }

    public void setActionType(String actionType) {
        this.actionType = actionType;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getPerformedAt() {
        return performedAt;
    }

    public void setPerformedAt(LocalDateTime performedAt) {
        this.performedAt = performedAt;
    }

    public String getOutcome() {
        return outcome;
    }

    public void setOutcome(String outcome) {
        this.outcome = outcome;
    }
}