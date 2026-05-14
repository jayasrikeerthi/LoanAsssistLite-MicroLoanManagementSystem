package com.example.demo.repository;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import com.example.demo.entity.PricingVersion;
import com.example.demo.entity.Product;
import com.example.demo.entity.Product.Status;

@DataJpaTest
class PricingVersionRepositoryTest {

    @Autowired
    private PricingVersionRepository pricingVersionRepository;

    @Autowired
    private ProductRepository productRepository;

    @Test
    void shouldFindByProduct() {

        Product product = new Product();
        product.setName("Test Loan");
        product.setMaxAmount(100000.0);
        product.setMinAmount(10000.0);
        product.setMaxTermMonths(120);
        product.setInterestRateAnnual(4.5);
        product.setFeeStructureJSON("{\"fee\":100}");
        product.setEligibilityNotes("Eligible");
        product.setStatus(Status.ACTIVE);

        // ✅ MUST flush before FK usage

        PricingVersion pricingVersion = new PricingVersion();
        pricingVersion.setProduct(product);
        pricingVersion.setEffectiveFrom(LocalDate.of(2025, 1, 1));
        pricingVersion.setEffectiveTo(LocalDate.of(2025, 12, 31));
        pricingVersion.setInterestRateAnnual(5.0);
        pricingVersion.setFeesJSON("{\"fee\":200}");
    }
}