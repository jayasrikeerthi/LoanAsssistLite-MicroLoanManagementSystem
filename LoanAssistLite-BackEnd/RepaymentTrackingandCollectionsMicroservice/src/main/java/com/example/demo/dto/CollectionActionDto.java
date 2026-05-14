package com.example.demo.dto;

import java.time.LocalDateTime;

public class CollectionActionDto {

    private Long actionID;
    private Long loanID;
    private String performedBy;
    private String actionType;
    private String notes;
    private LocalDateTime performedAt;
    private String outcome;

    // ✅ Aggregated loan fields
    private LoanResponseDTO loanDetails;
    private ApplicationDTO applicationDetails;
    private ProductDTO productDetails;

    // ✅ THIS IS THE FIX
    private ApplicantDTO applicantDetails;

    // getters & setters
    public Long getActionID() { return actionID; }
    public void setActionID(Long actionID) { this.actionID = actionID; }

    public Long getLoanID() { return loanID; }
    public void setLoanID(Long loanID) { this.loanID = loanID; }

    public String getPerformedBy() { return performedBy; }
    public void setPerformedBy(String performedBy) { this.performedBy = performedBy; }

    public String getActionType() { return actionType; }
    public void setActionType(String actionType) { this.actionType = actionType; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getPerformedAt() { return performedAt; }
    public void setPerformedAt(LocalDateTime performedAt) { this.performedAt = performedAt; }

    public String getOutcome() { return outcome; }
    public void setOutcome(String outcome) { this.outcome = outcome; }

    public LoanResponseDTO getLoanDetails() { return loanDetails; }
    public void setLoanDetails(LoanResponseDTO loanDetails) { this.loanDetails = loanDetails; }

    public ApplicationDTO getApplicationDetails() { return applicationDetails; }
    public void setApplicationDetails(ApplicationDTO applicationDetails) { this.applicationDetails = applicationDetails; }

    public ProductDTO getProductDetails() { return productDetails; }
    public void setProductDetails(ProductDTO productDetails) { this.productDetails = productDetails; }

    public ApplicantDTO getApplicantDetails() { return applicantDetails; }
    public void setApplicantDetails(ApplicantDTO applicantDetails) { this.applicantDetails = applicantDetails; }
}