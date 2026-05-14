package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.PricingResponseDTO;
import com.example.demo.dto.PricingVersionDTO;

public interface PricingVersionService 
{
    public PricingVersionDTO createPricingVersion(PricingVersionDTO dto);
    public PricingResponseDTO fetchByPricingId(Long pricingId);
    public List<PricingResponseDTO> fetchAllPricingVersions();
    public List<PricingResponseDTO> fetchByProductId(Long productId);
    public PricingVersionDTO updatePricingVersion(Long pricingId, PricingVersionDTO dto);
    public String deletePricingVersion(Long pricingId);
}