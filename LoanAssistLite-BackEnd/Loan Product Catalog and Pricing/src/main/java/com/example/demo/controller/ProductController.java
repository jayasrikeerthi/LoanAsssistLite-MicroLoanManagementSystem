package com.example.demo.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.ProductDTO;
import com.example.demo.entity.Product.Status;
import com.example.demo.service.ProductService;

@RestController
@RequestMapping("loanAssistLite/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    // ✅ CREATE PRODUCT
    @PostMapping("/createProducts")
    @AuditableAction(action = "PRODUCT_CREATED", resource = "PRODUCT")
    public ResponseEntity<Map<String, Object>> createProduct(
            @RequestBody ProductDTO productDTO) {

        ProductDTO created = productService.createProduct(productDTO);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Product has been created successfully.");
        response.put("data", created);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // ✅ FETCH PRODUCT BY ID
    @GetMapping("fetchProductsById/{productId}")
    public ResponseEntity<Map<String, Object>> getProductById(
            @PathVariable Long productId) {

        ProductDTO product = productService.fetchByProductId(productId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Product details retrieved successfully.");
        response.put("data", product);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ FETCH ALL PRODUCTS
    @GetMapping("/fetchAllProducts")
    public ResponseEntity<Map<String, Object>> getAllProducts() {

        List<ProductDTO> products = productService.fetchAllProducts();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Product list retrieved successfully.");
        response.put("data", products);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ UPDATE PRODUCT
    @PutMapping("/update/{productId}")
    @AuditableAction(action = "PRODUCT_UPDATED", resource = "PRODUCT")
    public ResponseEntity<Map<String, Object>> updateProduct(
            @PathVariable Long productId,
            @RequestBody ProductDTO productDTO) {

        ProductDTO updated = productService.updateProduct(productId, productDTO);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Product details have been updated successfully.");
        response.put("data", updated);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ DELETE PRODUCT
    @DeleteMapping("/delete/{productId}")
    @AuditableAction(action = "PRODUCT_DELETED", resource = "PRODUCT")
    public ResponseEntity<Map<String, Object>> deleteProduct(
            @PathVariable Long productId) {

        String result = productService.deleteProduct(productId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Product has been deleted successfully.");
        response.put("details", result);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ UPDATE PRODUCT STATUS via query param: PUT /{productId}/status?status=INACTIVE
    @PutMapping("/{productId}/status")
    @AuditableAction(action = "PRODUCT_STATUS_UPDATED", resource = "PRODUCT")
    public ResponseEntity<Map<String, Object>> updateProductStatus(
            @PathVariable Long productId,
            @RequestParam String status) {

        ProductDTO updated = productService.updateProductStatus(productId, status);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Product status has been updated successfully.");
        response.put("data", updated);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ UPDATE PRODUCT STATUS via path variable: PUT /{productId}/status/INACTIVE
    @PutMapping("/{productId}/status/{status}")
    @AuditableAction(action = "PRODUCT_STATUS_UPDATED", resource = "PRODUCT")
    public ResponseEntity<Map<String, Object>> updateProductStatusByPath(
            @PathVariable Long productId,
            @PathVariable String status) {

        ProductDTO updated = productService.updateProductStatus(productId, status);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Product status has been updated successfully.");
        response.put("data", updated);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ FETCH PRODUCTS BY STATUS
    @GetMapping("/status/{status}")
    public ResponseEntity<Map<String, Object>> getProductsByStatus(
            @PathVariable Status status) {

        List<ProductDTO> products = productService.fetchByStatus(status);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Products filtered by status retrieved successfully.");
        response.put("data", products);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}