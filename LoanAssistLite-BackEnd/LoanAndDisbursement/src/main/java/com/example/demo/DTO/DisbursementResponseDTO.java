package com.example.demo.DTO;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;

@JsonPropertyOrder({
    "disbursement",
    "loan",
    "applicationDetails"
})

public class DisbursementResponseDTO {

    private DisbursementDTO disbursement;
    private LoanDTO loan;

    // ✅ FULL application aggregate
    private ApplicationRequriedResponseDTO applicationDetails;

    public DisbursementDTO getDisbursement() {
        return disbursement;
    }

    public void setDisbursement(DisbursementDTO disbursement) {
        this.disbursement = disbursement;
    }

    public LoanDTO getLoan() {
        return loan;
    }

    public void setLoan(LoanDTO loan) {
        this.loan = loan;
    }

    public ApplicationRequriedResponseDTO getApplicationDetails() {
        return applicationDetails;
    }

    public void setApplicationDetails(ApplicationRequriedResponseDTO applicationDetails) {
        this.applicationDetails = applicationDetails;
    }
}