package com.example.demo.dto;

public class RequiredResponseDTO {

    private ApplicationDTO application; // Holds application details
    private ApplicantDTO applicant;    // Holds Applicant details
    private ProductDTO product;   // Holds Product details

    public ApplicationDTO getApplication() {
        return application;
    }

    public void setApplication(ApplicationDTO application) {
        this.application = application;
    }

    public ApplicantDTO getApplicant() {
        return applicant;
    }

    public void setApplicant(ApplicantDTO applicant) {
        this.applicant = applicant;
    }

    public ProductDTO getProduct() {
        return product;
    }

    public void setProduct(ProductDTO product) {
        this.product = product;
    }
}
