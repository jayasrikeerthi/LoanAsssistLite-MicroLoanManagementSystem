package com.example.demo.dto;

import java.util.List;

public class ApplicationUnderwritingResponseDTO {

    private ApplicantDTO applicant;
    private ApplicationDTO application;
    private ProductDTO product;

    private List<UnderwritingChecklistDTO> underwritingChecklist;
    private String overallStatus;
    private String message;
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
	public List<UnderwritingChecklistDTO> getUnderwritingChecklist() {
		return underwritingChecklist;
	}
	public void setUnderwritingChecklist(List<UnderwritingChecklistDTO> underwritingChecklist) {
		this.underwritingChecklist = underwritingChecklist;
	}
	public String getOverallStatus() {
		return overallStatus;
	}
	public void setOverallStatus(String overallStatus) {
		this.overallStatus = overallStatus;
	}
	public String getMessage() {
		return message;
	}
	public void setMessage(String message) {
		this.message = message;
	}

    // getters & setters
    
}
