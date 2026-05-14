package com.example.demo.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class ApplicationAggregateDTO {

    private ApplicantDTO applicant;
    private ApplicationDTO application;
    private ProductDTO product;

    public ApplicantDTO getApplicant() {
        return applicant;
    }
    public void setApplicant(ApplicantDTO applicant) {
        this.applicant = applicant;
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
}