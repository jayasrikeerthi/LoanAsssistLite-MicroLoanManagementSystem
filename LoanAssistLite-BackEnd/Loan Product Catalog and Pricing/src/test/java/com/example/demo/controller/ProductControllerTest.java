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

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.example.demo.dto.ProductDTO;
import com.example.demo.entity.Product.Status;
import com.example.demo.service.ProductService;
import com.fasterxml.jackson.databind.ObjectMapper;

@WebMvcTest(ProductController.class)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ProductService productService;

    private ProductDTO buildProductDTO() {
        ProductDTO dto = new ProductDTO();
        dto.setProductId(1L);
        dto.setName("Home Loan");
        dto.setMaxAmount(500000.0);
        dto.setMinAmount(50000.0);
        dto.setMaxTermMonths(360);
        dto.setInterestRateAnnual(6.5);
        dto.setFeeStructureJSON("{\"processingFee\":1000}");
        dto.setEligibilityNotes("Standard eligibility applies");
        dto.setStatus("ACTIVE");
        return dto;
    }

    @Test
    void shouldCreateProduct() throws Exception {
        ProductDTO dto = buildProductDTO();
        when(productService.createProduct(any(ProductDTO.class))).thenReturn(dto);

        mockMvc.perform(post("/loanAssistLite/products/createProducts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("Product has been created successfully."))
                .andExpect(jsonPath("$.data.productId").value(1))
                .andExpect(jsonPath("$.data.name").value("Home Loan"));
    }

    @Test
    void shouldGetProductById() throws Exception {
        ProductDTO dto = buildProductDTO();
        when(productService.fetchByProductId(1L)).thenReturn(dto);

        mockMvc.perform(get("/loanAssistLite/products/fetchProductsById/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.productId").value(1));
    }

    @Test
    void shouldGetAllProducts() throws Exception {
        ProductDTO dto = buildProductDTO();
        when(productService.fetchAllProducts()).thenReturn(List.of(dto));

        mockMvc.perform(get("/loanAssistLite/products/fetchAllProducts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].productId").value(1));
    }

    @Test
    void shouldUpdateProduct() throws Exception {
        ProductDTO dto = buildProductDTO();
        when(productService.updateProduct(eq(1L), any(ProductDTO.class))).thenReturn(dto);

        mockMvc.perform(put("/loanAssistLite/products/update/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Product details have been updated successfully."))
                .andExpect(jsonPath("$.data.productId").value(1));
    }

    @Test
    void shouldDeleteProduct() throws Exception {
        when(productService.deleteProduct(1L))
                .thenReturn("Product deleted successfully with ID: 1");

        mockMvc.perform(delete("/loanAssistLite/products/delete/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Product has been deleted successfully."));
    }

    @Test
    void shouldUpdateProductStatus() throws Exception {
        ProductDTO dto = buildProductDTO();
        when(productService.updateProductStatus(1L, "inactive")).thenReturn(dto);

        mockMvc.perform(put("/loanAssistLite/products/1/status")
                        .param("status", "inactive"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Product status has been updated successfully."));
    }

    @Test
    void shouldGetProductsByStatus() throws Exception {
        ProductDTO dto = buildProductDTO();
        when(productService.fetchByStatus(Status.ACTIVE)).thenReturn(List.of(dto));

        mockMvc.perform(get("/loanAssistLite/products/status/ACTIVE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].status").value("ACTIVE"));
    }
}