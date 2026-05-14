package com.example.demo.serviceimpl;


import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.demo.notification.NotificationPublisher;
import org.springframework.web.client.RestTemplate;

import com.example.demo.dto.*;
import com.example.demo.entity.CollectionAction;
import com.example.demo.repository.CollectionActionRepository;
import com.example.demo.serviceImpl.CollectionActionServiceImpl;

@ExtendWith(MockitoExtension.class)
class CollectionActionServiceImplTest {

    private CollectionActionServiceImpl service;

    @Mock
    private CollectionActionRepository repository;

    @Mock
    private NotificationPublisher notificationPublisher;

    @BeforeEach
    void setup() {
        LoanResponseDTO loan = new LoanResponseDTO();
        loan.setLoanId(1L);

        ApplicationDTO app = new ApplicationDTO();
        ProductDTO product = new ProductDTO();
        ApplicantDTO applicant = new ApplicantDTO();

        LoanWrapperDTO wrapper = new LoanWrapperDTO();
        wrapper.setLoan(loan);
        wrapper.setApplication(app);
        wrapper.setProduct(product);
        wrapper.setApplicant(applicant);

        RestTemplate restTemplate = new RestTemplate() {
            @Override
            public <T> T getForObject(String url, Class<T> responseType, Object... uriVariables) {
                return responseType.cast(new LoanWrapperDTO[]{wrapper});
            }
        };

        service = new CollectionActionServiceImpl(repository, restTemplate, notificationPublisher);
    }

    @Test
    void testGetAllActions() {

        CollectionAction action = new CollectionAction();
        action.setActionID(1L);
        action.setLoanID(1L);

        when(repository.findAll()).thenReturn(List.of(action));

        service.getAllActions(); // ✅ just ensure no exception
    }
}
