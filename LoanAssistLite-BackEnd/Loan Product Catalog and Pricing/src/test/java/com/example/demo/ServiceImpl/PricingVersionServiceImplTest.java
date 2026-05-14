package com.example.demo.ServiceImpl;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.demo.dto.PricingResponseDTO;
import com.example.demo.dto.PricingVersionDTO;
import com.example.demo.entity.PricingVersion;
import com.example.demo.entity.Product;
import com.example.demo.entity.Product.Status;
import com.example.demo.repository.PricingVersionRepository;
import com.example.demo.repository.ProductRepository;

@ExtendWith(MockitoExtension.class)
class PricingVersionServiceImplTest {

    @Mock
    private PricingVersionRepository pricingVersionRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private PricingVersionServiceImpl service;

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

    private PricingVersion buildPricingVersion() {
        PricingVersion pricingVersion = new PricingVersion();
        pricingVersion.setPricingId(1L);
        pricingVersion.setProduct(buildProduct());
        pricingVersion.setEffectiveFrom(LocalDate.of(2025, 1, 1));
        pricingVersion.setEffectiveTo(LocalDate.of(2025, 12, 31));
        pricingVersion.setInterestRateAnnual(5.0);
        pricingVersion.setFeesJSON("{\"fee\":200}");
        return pricingVersion;
    }

    private PricingVersionDTO buildPricingVersionDTO() {
        PricingVersionDTO dto = new PricingVersionDTO();
        dto.setProductId(1L);
        dto.setEffectiveFrom(LocalDate.of(2025, 1, 1));
        dto.setEffectiveTo(LocalDate.of(2025, 12, 31));
        dto.setInterestRateAnnual(5.0);
        dto.setFeesJSON("{\"fee\":200}");
        return dto;
    }

    @Test
    void shouldCreatePricingVersion() {
        PricingVersionDTO dto = buildPricingVersionDTO();
        when(productRepository.findById(1L)).thenReturn(Optional.of(buildProduct()));
        when(pricingVersionRepository.save(any(PricingVersion.class))).thenAnswer(invocation -> {
            PricingVersion entity = invocation.getArgument(0);
            entity.setPricingId(1L);
            return entity;
        });

        PricingVersionDTO result = service.createPricingVersion(dto);

        assertEquals(1L, result.getPricingId());
        assertEquals(5.0, result.getInterestRateAnnual());
    }

    @Test
    void shouldFetchByPricingId() {
        PricingVersion pricingVersion = buildPricingVersion();
        when(pricingVersionRepository.findById(1L)).thenReturn(Optional.of(pricingVersion));

        PricingResponseDTO response = service.fetchByPricingId(1L);

        assertEquals(1L, response.getPricing().getPricingId());
        assertEquals("Home Loan", response.getProduct().getName());
    }

    @Test
    void shouldFetchAllPricingVersions() {
        PricingVersion pricingVersion = buildPricingVersion();
        when(pricingVersionRepository.findAll()).thenReturn(List.of(pricingVersion));

        List<PricingResponseDTO> results = service.fetchAllPricingVersions();

        assertEquals(1, results.size());
        assertEquals("Home Loan", results.get(0).getProduct().getName());
    }

    @Test
    void shouldFetchByProductId() {
        Product product = buildProduct();
        PricingVersion pricingVersion = buildPricingVersion();
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(pricingVersionRepository.findByProduct(product)).thenReturn(List.of(pricingVersion));

        List<PricingResponseDTO> results = service.fetchByProductId(1L);

        assertEquals(1, results.size());
        assertEquals(1L, results.get(0).getPricing().getPricingId());
    }

    @Test
    void shouldUpdatePricingVersion() {
        PricingVersion existing = buildPricingVersion();
        PricingVersionDTO updateDto = buildPricingVersionDTO();
        updateDto.setFeesJSON("{\"fee\":250}");

        when(pricingVersionRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(pricingVersionRepository.save(any(PricingVersion.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PricingVersionDTO result = service.updatePricingVersion(1L, updateDto);

        assertEquals("{\"fee\":250}", result.getFeesJSON());
    }

    @Test
    void shouldDeletePricingVersion() {
        when(pricingVersionRepository.existsById(1L)).thenReturn(true);

        String result = service.deletePricingVersion(1L);

        assertEquals("PricingVersion deleted successfully with ID: 1", result);
    }

    @Test
    void shouldThrowWhenPricingVersionMissing() {
        when(pricingVersionRepository.findById(1L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> service.fetchByPricingId(1L));
    }
}
