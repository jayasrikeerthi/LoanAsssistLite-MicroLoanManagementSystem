package com.example.demo.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public class ProductDTO {

    private Long productId;
    private String name;
    private Double interestRateAnnual;
    private Double maxAmount;
    private Double minAmount;
    private Integer maxTermMonths;
    private String eligibilityNotes;

    public Long getProductId() {
        return productId;
    }
    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getName() {
        return name;
    }
    public void setName(String name) {
        this.name = name;
    }

    public Double getInterestRateAnnual() {
        return interestRateAnnual;
    }
    public void setInterestRateAnnual(Double interestRateAnnual) {
        this.interestRateAnnual = interestRateAnnual;
    }

    public Double getMaxAmount() {
        return maxAmount;
    }
    public void setMaxAmount(Double maxAmount) {
        this.maxAmount = maxAmount;
    }

    public Double getMinAmount() {
        return minAmount;
    }
    public void setMinAmount(Double minAmount) {
        this.minAmount = minAmount;
    }

    public Integer getMaxTermMonths() {
        return maxTermMonths;
    }
    public void setMaxTermMonths(Integer maxTermMonths) {
        this.maxTermMonths = maxTermMonths;
    }

    public String getEligibilityNotes() {
        return eligibilityNotes;
    }
    public void setEligibilityNotes(String eligibilityNotes) {
        this.eligibilityNotes = eligibilityNotes;
    }
}