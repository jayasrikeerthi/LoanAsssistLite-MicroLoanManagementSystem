package com.example.demo.ServiceImpl;

import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.PricingResponseDTO;
import com.example.demo.dto.PricingVersionDTO;
import com.example.demo.dto.ProductDTO;
import com.example.demo.entity.PricingVersion;
import com.example.demo.entity.Product;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.PricingVersionRepository;
import com.example.demo.repository.ProductRepository;
import com.example.demo.service.PricingVersionService;

@Service
public class PricingVersionServiceImpl implements PricingVersionService
{
    @Autowired
    private PricingVersionRepository pricingVersionRepository;

    @Autowired
    private ProductRepository productRepository;

    // ✅ ENTITY → PricingVersionDTO
    private PricingVersionDTO convertToDTO(PricingVersion entity)
    {
        PricingVersionDTO dto = new PricingVersionDTO();
        dto.setPricingId(entity.getPricingId());
        dto.setProductId(entity.getProduct().getProductId());
        dto.setEffectiveFrom(entity.getEffectiveFrom());
        dto.setEffectiveTo(entity.getEffectiveTo());
        dto.setInterestRateAnnual(entity.getInterestRateAnnual());
        dto.setFeesJSON(entity.getFeesJSON());
        return dto;
    }

    // ✅ ENTITY → ProductDTO (same microservice)
    private ProductDTO convertProductToDTO(Product product)
    {
        ProductDTO dto = new ProductDTO();
        dto.setProductId(product.getProductId());
        dto.setName(product.getName());
        dto.setMaxAmount(product.getMaxAmount());
        dto.setMinAmount(product.getMinAmount());
        dto.setMaxTermMonths(product.getMaxTermMonths());
        dto.setInterestRateAnnual(product.getInterestRateAnnual());
        dto.setFeeStructureJSON(product.getFeeStructureJSON());
        dto.setEligibilityNotes(product.getEligibilityNotes());
        dto.setStatus(product.getStatus().name());
        return dto;
    }

    // ✅ DTO → ENTITY
    private PricingVersion convertToEntity(PricingVersionDTO dto)
    {
        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() ->  new ResourceNotFoundException( "Product not found with ID: " + dto.getProductId()));
        PricingVersion entity = new PricingVersion();
        entity.setProduct(product);
        entity.setEffectiveFrom(dto.getEffectiveFrom());
        entity.setEffectiveTo(dto.getEffectiveTo());
        entity.setInterestRateAnnual(dto.getInterestRateAnnual());
        entity.setFeesJSON(dto.getFeesJSON());
        return entity;
    }

    // ✅ Build combined response
    private PricingResponseDTO buildPricingResponse(PricingVersion pricingVersion) 
    {
        PricingResponseDTO response = new PricingResponseDTO();
        response.setPricing(convertToDTO(pricingVersion));
        response.setProduct(convertProductToDTO(pricingVersion.getProduct()));
        return response;
    }

    // ✅ CREATE PRICING VERSION
    @AuditableAction(action = "PRICING_VERSION_CREATED", resource = "PRICING_VERSION")
    @Override
    public PricingVersionDTO createPricingVersion(PricingVersionDTO dto)
    {
        PricingVersion saved = pricingVersionRepository.save(convertToEntity(dto));
        return convertToDTO(saved);
    }

    // ✅ FETCH BY PRICING ID (WITH PRODUCT)
    @Override
    public PricingResponseDTO fetchByPricingId(Long pricingId)
    {
        PricingVersion pricing = pricingVersionRepository.findById(pricingId)
        		.orElseThrow(() -> new ResourceNotFoundException("PricingVersion not found with ID: " + pricingId));
        
        return buildPricingResponse(pricing);
    }

    // ✅ FETCH ALL PRICING VERSIONS (WITH PRODUCT)
    @Override
    public List<PricingResponseDTO> fetchAllPricingVersions() {

        List<PricingVersion> pricingList = pricingVersionRepository.findAll();
        List<PricingResponseDTO> responseList = new ArrayList<>();

        for (PricingVersion pv : pricingList)
        {
            responseList.add(buildPricingResponse(pv));
        }
        return responseList;
    }

    // ✅ FETCH BY PRODUCT (WITH PRODUCT DETAILS)
    @Override
    public List<PricingResponseDTO> fetchByProductId(Long productId)
    {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product not found with ID: " + productId));
        List<PricingVersion> pricingList = pricingVersionRepository.findByProduct(product);
        List<PricingResponseDTO> responseList = new ArrayList<>();
        for (PricingVersion pv : pricingList) {
            responseList.add(buildPricingResponse(pv));
        }
        return responseList;
    }

    // ✅ UPDATE PRICING VERSION
    @AuditableAction(action = "PRICING_VERSION_UPDATED", resource = "PRICING_VERSION")
    public PricingVersionDTO updatePricingVersion(Long pricingId, PricingVersionDTO dto)
    {
        PricingVersion existing = pricingVersionRepository.findById(pricingId)
                        .orElseThrow(() -> new ResourceNotFoundException( "PricingVersion not found with ID: " + pricingId));
        existing.setEffectiveFrom(dto.getEffectiveFrom());
        existing.setEffectiveTo(dto.getEffectiveTo());
        existing.setInterestRateAnnual(dto.getInterestRateAnnual());
        existing.setFeesJSON(dto.getFeesJSON());

        PricingVersion updated = pricingVersionRepository.save(existing);
        return convertToDTO(updated);
    }
    
    // DELETE PRICING VERSION
    @AuditableAction(action = "PRICING_VERSION_DELETED", resource = "PRICING_VERSION")
    public String deletePricingVersion(Long pricingId)
    {
        if (!pricingVersionRepository.existsById(pricingId)) { throw new ResourceNotFoundException(
                    "PricingVersion not found with ID: " + pricingId);
        }

        pricingVersionRepository.deleteById(pricingId);
        return "PricingVersion deleted successfully with ID: " + pricingId;
    }
}
