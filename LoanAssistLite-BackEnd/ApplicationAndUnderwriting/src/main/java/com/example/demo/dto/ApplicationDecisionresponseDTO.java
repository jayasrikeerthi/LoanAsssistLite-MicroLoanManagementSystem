//package com.example.demo.dto;
//
//import com.fasterxml.jackson.annotation.JsonInclude;
//
//@JsonInclude(JsonInclude.Include.NON_NULL)
//public class ApplicationDecisionresponseDTO {
//
//    private ApplicationDTO application;
//    private DecisionDTO decision;
//    private String overallStatus;
//    private String message;
//
//    // ===== Getters & Setters =====
//
//    public ApplicationDTO getApplication() {
//        return application;
//    }
//
//    public void setApplication(ApplicationDTO application) {
//        this.application = application;
//    }
//
//    public DecisionDTO getDecision() {
//        return decision;
//    }
//
//    public void setDecision(DecisionDTO decision) {
//        this.decision = decision;
//    }
//
//    public String getOverallStatus() {
//        return overallStatus;
//    }
//
//    public void setOverallStatus(String overallStatus) {
//        this.overallStatus = overallStatus;
//    }
//
//    public String getMessage() {
//        return message;
//    }
//
//    public void setMessage(String message) {
//        this.message = message;
//    }
//}

//======================================================================

//package com.example.demo.dto;
//
//import com.fasterxml.jackson.annotation.JsonInclude;
//
//@JsonInclude(JsonInclude.Include.NON_NULL)
//public class ApplicationDecisionresponseDTO {
//
//    private ApplicationDTO application;
//    private ApplicantDTO applicant;
//    private ProductDTO product;
//    private DecisionDTO decision;
//    private String overallStatus;
//    private String message;
//
//    public ApplicationDTO getApplication() {
//        return application;
//    }
//
//    public void setApplication(ApplicationDTO application) {
//        this.application = application;
//    }
//
//    public ApplicantDTO getApplicant() {
//        return applicant;
//    }
//
//    public void setApplicant(ApplicantDTO applicant) {
//        this.applicant = applicant;
//    }
//
//    public ProductDTO getProduct() {
//        return product;
//    }
//
//    public void setProduct(ProductDTO product) {
//        this.product = product;
//    }
//
//    public DecisionDTO getDecision() {
//        return decision;
//    }
//
//    public void setDecision(DecisionDTO decision) {
//        this.decision = decision;
//    }
//
//    public String getOverallStatus() {
//        return overallStatus;
//    }
//
//    public void setOverallStatus(String overallStatus) {
//        this.overallStatus = overallStatus;
//    }
//
//    public String getMessage() {
//        return message;
//    }
//
//    public void setMessage(String message) {
//        this.message = message;
//    }
//}
package com.example.demo.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApplicationDecisionresponseDTO {

    private ApplicantDTO applicant;
    private ApplicationDTO application;
    private ProductDTO product;
    private DecisionDTO decision;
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

    public DecisionDTO getDecision() {
        return decision;
    }
    public void setDecision(DecisionDTO decision) {
        this.decision = decision;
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
}