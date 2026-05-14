package com.example.demo.dto;

public class LoanWrapperDTO {

    private LoanResponseDTO loan;
    private ApplicationDTO application;
    private ProductDTO product;
    private ApplicantDTO applicant;   // ✅ IMPORTANT

    public LoanResponseDTO getLoan() {
        return loan;
    }

    public void setLoan(LoanResponseDTO loan) {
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

    public ApplicantDTO getApplicant() {
        return applicant;
    }

    public void setApplicant(ApplicantDTO applicant) {
        this.applicant = applicant;
    }
}