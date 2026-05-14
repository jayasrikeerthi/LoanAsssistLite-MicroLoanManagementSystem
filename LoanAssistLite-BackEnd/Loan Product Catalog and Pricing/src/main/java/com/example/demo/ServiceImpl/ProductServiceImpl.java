package com.example.demo.ServiceImpl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.ProductDTO;
import com.example.demo.entity.Product;
import com.example.demo.entity.Product.Status;
import com.example.demo.exception.InvalidStatusException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.entity.PricingVersion;
import com.example.demo.repository.PricingVersionRepository;
import com.example.demo.repository.ProductRepository;
import com.example.demo.service.ProductService;

@Service
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductRepository repository;

    @Autowired
    private PricingVersionRepository pricingVersionRepository;

    // ✅ COMMON STATUS VALIDATION (KEY ADDITION)
    private Status validateAndGetStatus(String status) {
        try {
            return Status.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new InvalidStatusException(
                "Entered invalid status. Allowed only ACTIVE and INACTIVE"
            );
        }
    }

    // ✅ ENTITY → DTO
    private ProductDTO convertToDTO(Product entity) {
        ProductDTO dto = new ProductDTO();
        dto.setProductId(entity.getProductId());
        dto.setName(entity.getName());
        dto.setMaxAmount(entity.getMaxAmount());
        dto.setMinAmount(entity.getMinAmount());
        dto.setMaxTermMonths(entity.getMaxTermMonths());
        dto.setInterestRateAnnual(entity.getInterestRateAnnual());
        dto.setFeeStructureJSON(entity.getFeeStructureJSON());
        dto.setEligibilityNotes(entity.getEligibilityNotes());
        dto.setStatus(
            entity.getStatus() != null ? entity.getStatus().name() : null
        );
        return dto;
    }

    // ✅ DTO → ENTITY (CREATE)
    private Product convertToEntity(ProductDTO dto) {
        Product entity = new Product();
        entity.setName(dto.getName());
        entity.setMaxAmount(dto.getMaxAmount());
        entity.setMinAmount(dto.getMinAmount());
        entity.setMaxTermMonths(dto.getMaxTermMonths());
        entity.setInterestRateAnnual(dto.getInterestRateAnnual());
        entity.setFeeStructureJSON(dto.getFeeStructureJSON());
        entity.setEligibilityNotes(dto.getEligibilityNotes());

        // ✅ STATUS VALIDATION APPLIED
        entity.setStatus(
            dto.getStatus() != null
                ? validateAndGetStatus(dto.getStatus())
                : Status.ACTIVE
        );

        return entity;
    }

    // ✅ CREATE PRODUCT
    @AuditableAction(action = "PRODUCT_CREATED", resource = "PRODUCT")
    @Override
    public ProductDTO createProduct(ProductDTO productDTO) {
        Product entity = convertToEntity(productDTO);
        Product saved = repository.save(entity);
        return convertToDTO(saved);
    }

    // ✅ FETCH PRODUCT BY ID
    @Override
    public ProductDTO fetchByProductId(Long productId) {
        Product product = repository.findById(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found with ID: " + productId));

        return convertToDTO(product);
    }

    // ✅ FETCH ALL PRODUCTS
    @Override
    public List<ProductDTO> fetchAllProducts() {
        List<Product> products = repository.findAll();
        List<ProductDTO> dtoList = new ArrayList<>();

        for (Product product : products) {
            dtoList.add(convertToDTO(product));
        }
        return dtoList;
    }

    // ✅ UPDATE PRODUCT
    @AuditableAction(action = "PRODUCT_UPDATED", resource = "PRODUCT")
    @Override
    public ProductDTO updateProduct(Long productId, ProductDTO productDTO) {
        Product existing = repository.findById(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found with ID: " + productId));

        existing.setName(productDTO.getName());
        existing.setMaxAmount(productDTO.getMaxAmount());
        existing.setMinAmount(productDTO.getMinAmount());
        existing.setMaxTermMonths(productDTO.getMaxTermMonths());
        existing.setInterestRateAnnual(productDTO.getInterestRateAnnual());
        existing.setFeeStructureJSON(productDTO.getFeeStructureJSON());
        existing.setEligibilityNotes(productDTO.getEligibilityNotes());

        if (productDTO.getStatus() != null) {
            existing.setStatus(validateAndGetStatus(productDTO.getStatus()));
        }

        Product updated = repository.save(existing);
        return convertToDTO(updated);
    }

    // ✅ DELETE PRODUCT
    @AuditableAction(action = "PRODUCT_DELETED", resource = "PRODUCT")
    @Override
    public String deleteProduct(Long productId) {
        Product product = repository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product not found with ID: " + productId));

        // Delete child pricing versions first to avoid FK constraint violation
        List<PricingVersion> versions = pricingVersionRepository.findByProduct(product);
        pricingVersionRepository.deleteAll(versions);

        repository.deleteById(productId);
        return "Product deleted successfully with ID: " + productId;
    }

    // ✅ UPDATE PRODUCT STATUS
    @AuditableAction(action = "PRODUCT_STATUS_UPDATED", resource = "PRODUCT")
    @Override
    public ProductDTO updateProductStatus(Long productId, String status) {
        Product product = repository.findById(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found with ID: " + productId));

        product.setStatus(validateAndGetStatus(status));
        return convertToDTO(repository.save(product));
    }

    // ✅ FETCH PRODUCTS BY STATUS
    @Override
    public List<ProductDTO> fetchByStatus(Status status) {
        List<Product> products = repository.findByStatus(status);
        List<ProductDTO> dtoList = new ArrayList<>();

        for (Product product : products) {
            dtoList.add(convertToDTO(product));
        }
        return dtoList;
    }
}