package com.example.demo.service;

import com.example.demo.dto.LoanResponseDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class LoanServiceClient {

    @Autowired
    private RestTemplate restTemplate;

    private static final String LOAN_SERVICE_URL = "http://loan-service/api/loans/"; // Assuming Eureka or hardcoded URL

    public String getLoanDetails(Long loanId) {
        String url = LOAN_SERVICE_URL + loanId;
        return restTemplate.getForObject(url, String.class);
    }

    public LoanResponseDTO getLoanDetailsById(Long loanId) {
        String url = LOAN_SERVICE_URL + loanId;
        return restTemplate.getForObject(url, LoanResponseDTO.class);
    }

    public void updateLoanStatus(Long loanId, String status) {
        String url = LOAN_SERVICE_URL + loanId + "/status";
        restTemplate.put(url, status);
    }
}