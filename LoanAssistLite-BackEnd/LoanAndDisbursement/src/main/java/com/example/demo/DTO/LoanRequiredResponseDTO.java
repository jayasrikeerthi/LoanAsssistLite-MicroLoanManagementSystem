package com.example.demo.DTO;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;

@JsonPropertyOrder({
    "loan",
    "application"
})

public class LoanRequiredResponseDTO {
 
    private LoanDTO loan;
    private ApplicationDTO application;
    private ProductDTO product;
 
    // ✅ ADD THIS
    private ApplicantDTO applicant;
 
    public LoanDTO getLoan() {
        return loan;
    }
 
    public void setLoan(LoanDTO loan) {
        this.loan = loan;
    }
 
    public ApplicationDTO getApplication() {
        return application;
    }
 
    public void setApplication(ApplicationDTO application) {
        this.application = application;
    }
 
    public ProductDTO getProduct() {
        return product;
    }
 
    public void setProduct(ProductDTO product) {
        this.product = product;
    }
 
    // ✅ applicant getter/setter
    public ApplicantDTO getApplicant() {
        return applicant;
    }
 
    public void setApplicant(ApplicantDTO applicant) {
        this.applicant = applicant;
    }
}
 