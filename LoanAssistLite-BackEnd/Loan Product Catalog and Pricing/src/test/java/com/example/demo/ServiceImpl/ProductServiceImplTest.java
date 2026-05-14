package com.example.demo.ServiceImpl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;
import java.util.Collections;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.demo.dto.ProductDTO;
import com.example.demo.entity.Product;
import com.example.demo.entity.Product.Status;
import com.example.demo.repository.PricingVersionRepository;
import com.example.demo.repository.ProductRepository;

@ExtendWith(MockitoExtension.class)
class ProductServiceImplTest {

    @Mock
    private ProductRepository repository;

    @Mock
    private PricingVersionRepository pricingVersionRepository;

    @InjectMocks
    private ProductServiceImpl service;

    private Product buildProduct() {
        Product product = new Product();
        product.setProductId(1L);
        product.setName("Home Loan");
        product.setMaxAmount(500000.0);
        product.setMinAmount(50000.0);
        product.setMaxTermMonths(360);
        product.setInterestRateAnnual(6.5);
        product.setFeeStructureJSON("{\"processingFee\":1000}");
        product.setEligibilityNotes("Standard eligibility applies");
        product.setStatus(Status.ACTIVE);
        return product;
    }

    private ProductDTO buildProductDTO() {
        ProductDTO dto = new ProductDTO();
        dto.setName("Home Loan");
        dto.setMaxAmount(500000.0);
        dto.setMinAmount(50000.0);
        dto.setMaxTermMonths(360);
        dto.setInterestRateAnnual(6.5);
        dto.setFeeStructureJSON("{\"processingFee\":1000}");
        dto.setEligibilityNotes("Standard eligibility applies");
        dto.setStatus("active");
        return dto;
    }

    @Test
    void shouldCreateProduct() {
        ProductDTO productDTO = buildProductDTO();
        Product saved = buildProduct();
        when(repository.save(any(Product.class))).thenReturn(saved);

        ProductDTO result = service.createProduct(productDTO);

        assertEquals(1L, result.getProductId());
        assertEquals("Home Loan", result.getName());
        assertEquals("ACTIVE", result.getStatus());
    }

    @Test
    void shouldFetchByProductId() {
        Product product = buildProduct();
        when(repository.findById(1L)).thenReturn(Optional.of(product));

        ProductDTO result = service.fetchByProductId(1L);

        assertEquals(1L, result.getProductId());
        assertEquals("Home Loan", result.getName());
    }

    @Test
    void shouldThrowWhenProductNotFound() {
        when(repository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> service.fetchByProductId(1L));
    }

    @Test
    void shouldFetchAllProducts() {
        Product product = buildProduct();
        when(repository.findAll()).thenReturn(List.of(product));

        List<ProductDTO> result = service.fetchAllProducts();

        assertEquals(1, result.size());
        assertEquals("Home Loan", result.get(0).getName());
    }

    @Test
    void shouldUpdateProduct() {
        Product existing = buildProduct();
        ProductDTO updateDto = buildProductDTO();
        updateDto.setName("Updated Loan");
        updateDto.setStatus("inactive");

        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ProductDTO result = service.updateProduct(1L, updateDto);

        assertEquals("Updated Loan", result.getName());
        assertEquals("INACTIVE", result.getStatus());
    }

    @Test
    void shouldDeleteProduct() {
        Product product = buildProduct();
        when(repository.findById(1L)).thenReturn(Optional.of(product));
        when(pricingVersionRepository.findByProduct(product)).thenReturn(Collections.emptyList());

        String result = service.deleteProduct(1L);

        assertEquals("Product deleted successfully with ID: 1", result);
    }

    @Test
    void shouldThrowOnDeleteMissingProduct() {
        when(repository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> service.deleteProduct(1L));
    }

    @Test
    void shouldUpdateProductStatus() {
        Product existing = buildProduct();
        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ProductDTO result = service.updateProductStatus(1L, "inactive");

        assertEquals("INACTIVE", result.getStatus());
    }

    @Test
    void shouldFetchByStatus() {
        Product product = buildProduct();
        when(repository.findByStatus(Status.ACTIVE)).thenReturn(List.of(product));

        List<ProductDTO> result = service.fetchByStatus(Status.ACTIVE);

        assertEquals(1, result.size());
        assertEquals("ACTIVE", result.get(0).getStatus());
    }
}
