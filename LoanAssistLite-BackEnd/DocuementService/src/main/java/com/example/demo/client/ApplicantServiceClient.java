package com.example.demo.client;

import com.example.demo.dto.ApplicantDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
public class ApplicantServiceClient {

    private final RestTemplate restTemplate;
    private final String baseUrl;

    public ApplicantServiceClient(RestTemplate restTemplate,
                                  @Value("${microservices.applicant-service.url:http://localhost:8100}") String baseUrl) {
        this.restTemplate = restTemplate;
        this.baseUrl = baseUrl;
    }

    public ApplicantDTO getApplicantById(Long id) {
        String url = String.format("%s/applicants/%d", baseUrl, id);
        return restTemplate.getForObject(url, ApplicantDTO.class);
    }
}
