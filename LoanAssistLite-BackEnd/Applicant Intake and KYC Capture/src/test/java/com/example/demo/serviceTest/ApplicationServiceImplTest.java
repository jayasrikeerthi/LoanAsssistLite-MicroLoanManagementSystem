package com.example.demo.serviceTest;

import com.example.demo.dto.ApplicationDTO;
import com.example.demo.dto.ProductDTO;
import com.example.demo.entity.Applicant;
import com.example.demo.entity.Application;
import com.example.demo.exception.ApplicationNotFoundException;
import com.example.demo.exception.InvalidApplicationException;
import com.example.demo.notification.NotificationPublisher;
import com.example.demo.repository.ApplicantRepository;
import com.example.demo.repository.ApplicationRepository;
import com.example.demo.serviceImpl.ApplicationServiceImpl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceImplTest {

    @Mock
    private ApplicationRepository applicationRepository;

    @Mock
    private ApplicantRepository applicantRepository;

    @Mock
    private RestTemplate restTemplate;
    
    @Mock // 🔴 Add this to fix the NullPointerException
    private NotificationPublisher notificationPublisher;

    @InjectMocks
    private ApplicationServiceImpl service;

    private Applicant applicant;
    private Application entity;
    private ApplicationDTO dto;

    @BeforeEach
    void setUp() {
        applicant = new Applicant();
        applicant.setApplicantId(1L);
        applicant.setName("Ravi");
        applicant.setDob(LocalDate.of(1990, 1, 1));
        applicant.setNationalId("NID-101");
        applicant.setAddress("Chennai");
        applicant.setContactInfo("9000000001");
        applicant.setKycStatus("VERIFIED");

        entity = new Application();
        entity.setApplicant(applicant);
        entity.setProductId(100L);
        entity.setRequestedAmount(250000.0);
        entity.setTermMonths(24);
        entity.setPurpose("Home");
        entity.setSubmittedAt(LocalDateTime.now());
        entity.setStatus("INACTIVE");

        dto = new ApplicationDTO();
        dto.setApplicantId(1L);
        dto.setProductId(100L);
        dto.setRequestedAmount(250000.0);
        dto.setTermMonths(24);
        dto.setPurpose("Home");
        dto.setStatus("INACTIVE");
    }

    @Test
    void createNewApplication_validInput_returnsDto() {
        when(applicantRepository.findById(1L))
                .thenReturn(Optional.of(applicant));

        when(applicationRepository.save(any(Application.class)))
                .thenAnswer(i -> {
                    Application app = i.getArgument(0);
                    app.setSubmittedAt(LocalDateTime.now());
                    return app;
                });

        ApplicationDTO result = service.createNewApplication(dto);

        assertEquals(1L, result.getApplicantId());
        assertEquals(100L, result.getProductId());
        assertNotNull(result.getSubmittedAt());
    }

    @Test
    void submitApplication_invalidAmount_throwsException() {
        entity.setRequestedAmount(0.0);
        when(applicationRepository.findById(10L))
                .thenReturn(Optional.of(entity));

        assertThrows(InvalidApplicationException.class,
                () -> service.submitApplication(10L));
    }

    @Test
    void deleteApplication_notFound_throwsException() {
        when(applicationRepository.existsById(99L)).thenReturn(false);

        assertThrows(ApplicationNotFoundException.class,
                () -> service.deleteApplication(99L));
    }

    @Test
    void getProduct_whenServiceUnavailable_returnsFallback() {
        when(restTemplate.getForObject(anyString(), eq(Map.class)))
                .thenThrow(RuntimeException.class);

        ProductDTO product = service.getProduct(500L);

        assertEquals(500L, product.getProductId());
        assertEquals("PRODUCT SERVICE UNAVAILABLE", product.getName());
        assertEquals("UNAVAILABLE", product.getStatus());
    }
}