package com.example.demo.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.PricingResponseDTO;
import com.example.demo.dto.PricingVersionDTO;
import com.example.demo.entity.Product;
import com.example.demo.service.PricingVersionService;

@RestController
@RequestMapping("loanAssistLite/pricing-Versions")
public class PricingVersionController {

    @Autowired
    private PricingVersionService pricingVersionService;

    // ✅ CREATE PRICING VERSION
    @PostMapping("/createPricing-Versions")
    public ResponseEntity<Map<String, Object>> createPricingVersion(
            @RequestBody PricingVersionDTO dto) {

        PricingVersionDTO created = pricingVersionService.createPricingVersion(dto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Pricing version has been created successfully.");
        response.put("data", created);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // ✅ FETCH PRICING VERSION BY ID (WITH PRODUCT DETAILS)
    @GetMapping("/fetchPricing-VersionById/{pricingId}")
    public ResponseEntity<Map<String, Object>> getPricingVersionById(
            @PathVariable Long pricingId) {

        PricingResponseDTO pricing = pricingVersionService.fetchByPricingId(pricingId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Pricing version details retrieved successfully.");
        response.put("data", pricing);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ FETCH ALL PRICING VERSIONS (WITH PRODUCT DETAILS)
    @GetMapping("/fetchAllPricing-Versions")
    public ResponseEntity<Map<String, Object>> getAllPricingVersions() {

        List<PricingResponseDTO> list =
                pricingVersionService.fetchAllPricingVersions();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "All pricing versions retrieved successfully.");
        response.put("data", list);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ FETCH PRICING VERSIONS BY PRODUCT
    @GetMapping("/by-product/{productId}")
    public ResponseEntity<Map<String, Object>> getByProduct(
            @PathVariable Long productId) {

        List<PricingResponseDTO> list =
                pricingVersionService.fetchByProductId(productId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Pricing versions for the given product retrieved successfully.");
        response.put("data", list);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ UPDATE PRICING VERSION
    @PutMapping("/update/{pricingId}")
    public ResponseEntity<Map<String, Object>> updatePricingVersion(
            @PathVariable Long pricingId,
            @RequestBody PricingVersionDTO dto) {

        PricingVersionDTO updated =
                pricingVersionService.updatePricingVersion(pricingId, dto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Pricing version has been updated successfully.");
        response.put("data", updated);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ DELETE PRICING VERSION
    @DeleteMapping("/delete/{pricingId}")
    public ResponseEntity<Map<String, Object>> deletePricingVersion(
            @PathVariable Long pricingId) {

        String result =
                pricingVersionService.deletePricingVersion(pricingId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Pricing version has been deleted successfully.");
        response.put("details", result);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}