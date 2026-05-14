package com.example.demo.dto;

import com.example.demo.entity.Product;

public class PricingResponseDTO {

    private PricingVersionDTO pricing;
    private ProductDTO product;

    public PricingVersionDTO getPricing() {
        return pricing;
    }

    public void setPricing(PricingVersionDTO pricing) {
        this.pricing = pricing;
    }

    public ProductDTO getProduct() {
        return product;
    }

    public void setProduct(ProductDTO product) {
        this.product = product;
    }

	public void setProduct(Product product2) {
		// TODO Auto-generated method stub
		
	}
}
