package com.example.demo.serviceImpl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.example.demo.dto.ApplicantDTO;
import com.example.demo.dto.ApplicationDTO;
import com.example.demo.dto.ProductDTO;
import com.example.demo.dto.RequiredResponseDTO;
import com.example.demo.entity.Applicant;
import com.example.demo.entity.Application;
import com.example.demo.exception.ApplicationNotFoundException;
import com.example.demo.exception.InvalidApplicationException;
import com.example.demo.repository.ApplicantRepository;
import com.example.demo.repository.ApplicationRepository;
import com.example.demo.notification.NotificationPublisher;
import com.example.demo.service.ApplicationService;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;

@Service
public class ApplicationServiceImpl implements ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private ApplicantRepository applicantRepository;

    @Autowired
    //  For making HTTP calls to external services (Product Service).
    private RestTemplate restTemplate; 
   
    @Autowired
    // Publishes notifications when applications are created, updated, or deleted.
    private NotificationPublisher notificationPublisher; 
    
    @Autowired
    @Lazy // Injects itself lazily (used for resilience/circuit breaker scenarios).
    private ApplicationService applicationService;


        // ✅ Product endpoint for fetching by id - Base URL for fetching product details from another microservice.
    private static final String PRODUCT_SERVICE_URL =
            "http://PRODUCT-SERVICE/loanAssistLite/products/fetchProductsById/";
    
    // ETITY -> DTO
    private ApplicationDTO convertToDTO(Application entity) {

        ApplicationDTO dto = new ApplicationDTO();
        dto.setApplicationId(entity.getApplicationId());
        dto.setApplicantId(entity.getApplicant().getApplicantId());
        dto.setProductId(entity.getProductId());
        dto.setRequestedAmount(entity.getRequestedAmount());
        dto.setTermMonths(entity.getTermMonths());
        dto.setPurpose(entity.getPurpose());
        dto.setStatus(entity.getStatus());
        dto.setSubmittedAt(entity.getSubmittedAt()); // ✅ FIX

        return dto;
    }
    
    //  DTO → ENTITY 
    private Application convertToEntity(ApplicationDTO dto) {

        Applicant applicant = applicantRepository.findById(dto.getApplicantId())
                .orElseThrow(() ->
                        new InvalidApplicationException(
                                "Applicant not found with ID: " + dto.getApplicantId()));
        Application entity = new Application();
        entity.setApplicant(applicant);
        entity.setProductId(dto.getProductId());
        entity.setRequestedAmount(dto.getRequestedAmount());
        entity.setTermMonths(dto.getTermMonths());
        entity.setPurpose(dto.getPurpose());
        entity.setStatus(dto.getStatus() != null ? dto.getStatus() : "INACTIVE");
        return entity;
    }

  
    // APPLICANT → DTO
    private ApplicantDTO convertApplicantToDTO(Applicant applicant) {

        ApplicantDTO dto = new ApplicantDTO();
        dto.setApplicantId(applicant.getApplicantId());
        dto.setName(applicant.getName());
        dto.setDob(applicant.getDob());
        dto.setNationalId(applicant.getNationalId());
        dto.setAddress(applicant.getAddress());
        dto.setContactInfo(applicant.getContactInfo());
        dto.setKycStatus(applicant.getKycStatus());
        return dto;
    }


    /* ============================
       SERVICE METHODS
       ============================ */

    @Override
    public ApplicationDTO createNewApplication(ApplicationDTO dto) {

        Application entity = convertToEntity(dto);
        entity.setSubmittedAt(LocalDateTime.now());

        Application saved = applicationRepository.save(entity);
         
        notificationPublisher.publish(null, saved.getApplicationId(),
            "New application submitted with ID: " + saved.getApplicationId() + " | Status: " + saved.getStatus(),
            "APPLICATION");
        
        return convertToDTO(saved);
    }

    @Override
    public ApplicationDTO fetchByApplicationId(Long applicationId) {

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                        new ApplicationNotFoundException(
                                "Application not found with ID: " + applicationId));

        return convertToDTO(application);
    }

    @Override
    public List<RequiredResponseDTO> fetchAllApplications() {

        List<RequiredResponseDTO> list = new ArrayList<>();

        for (Application application : applicationRepository.findAll()) {
            list.add(buildRequiredResponse(application));
        }

        return list;
    }

    @Override
    public ApplicationDTO updateApplication(Long applicationId, ApplicationDTO dto) {

        Application existing = applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                        new ApplicationNotFoundException(
                                "Application not found with ID: " + applicationId));

        if (dto.getApplicantId() != null) {
            Applicant applicant = applicantRepository.findById(dto.getApplicantId())
                    .orElseThrow(() ->
                            new InvalidApplicationException(
                                    "Applicant not found with ID: " + dto.getApplicantId()));
            existing.setApplicant(applicant);
        }
        existing.setProductId(dto.getProductId());
        existing.setRequestedAmount(dto.getRequestedAmount());
        existing.setTermMonths(dto.getTermMonths());
        existing.setPurpose(dto.getPurpose());
        existing.setStatus(dto.getStatus());

        Application updated = applicationRepository.save(existing);
        
        notificationPublisher.publish(null, updated.getApplicationId(),
            "Application updated with ID: " + updated.getApplicationId() + " | Status: " + updated.getStatus(),
            "APPLICATION");
        
        return convertToDTO(updated);
    }

    @Override
    public String deleteApplication(Long applicationId) {

        if (!applicationRepository.existsById(applicationId)) {
            throw new ApplicationNotFoundException(
                "Application not found with ID: " + applicationId);
        }
        applicationRepository.deleteById(applicationId);
        
        notificationPublisher.publish(null, applicationId,
            "Application deleted with ID: " + applicationId,
            "APPLICATION");

        return "Application deleted successfully with ID: " + applicationId;
    }

    @Override
    public ApplicationDTO updateStatus(Long applicationId, String status) {

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                        new ApplicationNotFoundException(
                                "Application not found with ID: " + applicationId));

        application.setStatus(status);
        return convertToDTO(applicationRepository.save(application));
    }

    @Override
    public ApplicationDTO submitApplication(Long applicationId) {

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                        new ApplicationNotFoundException(
                                "Application not found with ID: " + applicationId));

        if (application.getRequestedAmount() <= 0) {
            throw new InvalidApplicationException(
                    "Requested amount must be greater than zero");
        }

        if (application.getTermMonths() <= 0) {
            throw new InvalidApplicationException(
                    "Term months must be greater than zero");
        }

        application.setSubmittedAt(LocalDateTime.now());
        application.setStatus("ACTIVE");

        return convertToDTO(applicationRepository.save(application));
    }
    

    // PRODUCT SERVICE CALL -> Calls external Product Service via RestTemplate.
    @CircuitBreaker(name = "productService", fallbackMethod = "productFallback")
    public ProductDTO getProduct(Long productId) {

        if (productId == null) {
            return null;
        }

        try {
            // ✅ Wraps response in Map, extracts "data".
            Map<String, Object> response =
                    restTemplate.getForObject(
                            PRODUCT_SERVICE_URL + productId,
                            Map.class);

            if (response == null || response.get("data") == null) {
                return null;
            }

            // ✅ unwrap "data"
            Object data = response.get("data");

            return new com.fasterxml.jackson.databind.ObjectMapper()
                    .convertValue(data, ProductDTO.class); // Converts to ProductDTO

        } catch (Exception e) {
            return productFallback(productId, e);
        }
    }

    public ProductDTO productFallback(Long productId, Throwable ex) {
        ProductDTO fallback = new ProductDTO();
        fallback.setProductId(productId);
        fallback.setName("PRODUCT SERVICE UNAVAILABLE");
        fallback.setStatus("UNAVAILABLE");
        return fallback;
    }

    // AGGREGATED RESPONSE -> Combines ApplicationDTO, ApplicantDTO, and ProductDTO into a single RequiredResponseDTO.
    private RequiredResponseDTO buildRequiredResponse(Application application) {

        RequiredResponseDTO response = new RequiredResponseDTO();
        response.setApplication(convertToDTO(application));
        response.setApplicant(convertApplicantToDTO(application.getApplicant()));
        response.setProduct(getProduct(application.getProductId()));
        return response;
    }

    @Override
    public RequiredResponseDTO fetchFullApplicationDetails(Long applicationId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() ->
                        new ApplicationNotFoundException(
                                "Application not found with ID: " + applicationId));
        RequiredResponseDTO response = new RequiredResponseDTO();
        response.setApplication(convertToDTO(application));
        response.setApplicant(convertApplicantToDTO(application.getApplicant()));
        response.setProduct(getProduct(application.getProductId()));
        return response; // Builds and returns full aggregated response.
    }

    @Override
    public List<ApplicationDTO> findByStatus(String status) {
        List<Application> applications = applicationRepository.findByStatus(status);
        List<ApplicationDTO> dtoList = new ArrayList<>();
        for (Application application : applications) {
            dtoList.add(convertToDTO(application));
        }
        return dtoList;
    }


    @Override
    public List<RequiredResponseDTO> findByApplicantId(Long applicantId) {
        List<Application> applications =
                applicationRepository.findByApplicant_ApplicantId(applicantId);
        List<RequiredResponseDTO> responseList = new ArrayList<>();
        for (Application application : applications) {
            responseList.add(buildRequiredResponse(application));
        }
        return responseList;
    }

    @Override
    public List<RequiredResponseDTO> findByProductId(Long productId) {

        List<Application> applications =
                applicationRepository.findByProductId(productId);
        List<RequiredResponseDTO> responseList = new ArrayList<>();
        for (Application application : applications) {
            responseList.add(buildRequiredResponse(application));
        }
        return responseList;
    }
}