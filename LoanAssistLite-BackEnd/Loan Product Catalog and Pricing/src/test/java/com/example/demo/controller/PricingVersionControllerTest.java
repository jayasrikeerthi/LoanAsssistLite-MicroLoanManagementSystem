package com.example.demo.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.example.demo.dto.PricingResponseDTO;
import com.example.demo.dto.PricingVersionDTO;
import com.example.demo.entity.Product;
import com.example.demo.service.PricingVersionService;
import com.fasterxml.jackson.databind.ObjectMapper;

@WebMvcTest(PricingVersionController.class)
class PricingVersionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private PricingVersionService pricingVersionService;

    private PricingVersionDTO buildPricingVersionDTO() {
        PricingVersionDTO dto = new PricingVersionDTO();
        dto.setPricingId(1L);
        dto.setProductId(1L);
        dto.setEffectiveFrom(LocalDate.of(2025, 1, 1));
        dto.setEffectiveTo(LocalDate.of(2025, 12, 31));
        dto.setInterestRateAnnual(5.0);
        dto.setFeesJSON("{\"fee\":200}");
        return dto;
    }

    private PricingResponseDTO buildPricingResponse() {
        PricingResponseDTO response = new PricingResponseDTO();
        response.setPricing(buildPricingVersionDTO());

        Product product = new Product();
        product.setProductId(1L);
        product.setName("Home Loan");

        response.setProduct(product);
        return response;
    }

    @Test
    void shouldCreatePricingVersion() throws Exception {
        PricingVersionDTO dto = buildPricingVersionDTO();
        when(pricingVersionService.createPricingVersion(any(PricingVersionDTO.class)))
                .thenReturn(dto);

        mockMvc.perform(post("/loanAssistLite/pricing-Versions/createPricing-Versions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message")
                        .value("Pricing version has been created successfully."))
                .andExpect(jsonPath("$.data.pricingId").value(1));
    }

    @Test
    void shouldGetPricingVersionById() throws Exception {
        PricingResponseDTO response = buildPricingResponse();
        when(pricingVersionService.fetchByPricingId(1L)).thenReturn(response);

        mockMvc.perform(get("/loanAssistLite/pricing-Versions/fetchPricing-VersionById/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Pricing version details retrieved successfully."))
                .andExpect(jsonPath("$.data.pricing.pricingId").value(1));
    }

    @Test
    void shouldGetAllPricingVersions() throws Exception {
        PricingResponseDTO response = buildPricingResponse();
        when(pricingVersionService.fetchAllPricingVersions())
                .thenReturn(List.of(response));

        mockMvc.perform(get("/loanAssistLite/pricing-Versions/fetchAllPricing-Versions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("All pricing versions retrieved successfully."))
                .andExpect(jsonPath("$.data[0].pricing.pricingId").value(1));
    }

    @Test
    void shouldGetByProduct() throws Exception {
        PricingResponseDTO response = buildPricingResponse();

        when(pricingVersionService.fetchByProductId(1L))
                .thenReturn(List.of(response));

        mockMvc.perform(get("/loanAssistLite/pricing-Versions/by-product/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Pricing versions for the given product retrieved successfully."))
                .andExpect(jsonPath("$.data[0].pricing.pricingId").value(1));
    }

    @Test
    void shouldUpdatePricingVersion() throws Exception {
        PricingVersionDTO dto = buildPricingVersionDTO();
        when(pricingVersionService.updatePricingVersion(eq(1L), any(PricingVersionDTO.class)))
                .thenReturn(dto);

        mockMvc.perform(put("/loanAssistLite/pricing-Versions/update/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Pricing version has been updated successfully."))
                .andExpect(jsonPath("$.data.pricingId").value(1));
    }

    @Test
    void shouldDeletePricingVersion() throws Exception {
        when(pricingVersionService.deletePricingVersion(1L))
                .thenReturn("PricingVersion deleted successfully with ID: 1");

        mockMvc.perform(delete("/loanAssistLite/pricing-Versions/delete/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Pricing version has been deleted successfully."));
    }
}
