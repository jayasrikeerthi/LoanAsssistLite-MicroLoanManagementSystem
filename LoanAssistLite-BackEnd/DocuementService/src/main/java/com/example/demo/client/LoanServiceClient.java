package com.example.demo.client;

import com.example.demo.dto.LoanDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class LoanServiceClient {

    private final RestTemplate restTemplate;
    private final String baseUrl;

    public LoanServiceClient(RestTemplate restTemplate,
                             @Value("${microservices.loan-service.url:http://localhost:8200}") String baseUrl) {
        this.restTemplate = restTemplate;
        this.baseUrl = baseUrl;
    }

    public LoanDTO getLoanById(Long id) {
        String url = String.format("%s/loans/%d", baseUrl, id);
        return restTemplate.getForObject(url, LoanDTO.class);
    }
}
