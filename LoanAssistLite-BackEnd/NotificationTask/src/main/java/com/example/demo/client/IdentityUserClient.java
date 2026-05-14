package com.example.demo.client;

import com.example.demo.dto.UserDTO;
import com.example.demo.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
public class IdentityUserClient {

    private final RestClient restClient;
    private final String identityBaseUrl;

    public IdentityUserClient(RestClient.Builder restClientBuilder,
                              @Value("${services.identity.base-url}") String identityBaseUrl) {
        this.restClient = restClientBuilder.build();
        this.identityBaseUrl = identityBaseUrl;
    }

    public UserDTO fetchUserById(Long userId) {
        try {
            return fetchFromPath(identityBaseUrl + "/loanAssistLite/users/{userId}", userId);
        } catch (RestClientException ex) {
            try {
                return fetchFromPath(identityBaseUrl + "/LoanAssist/users/{userId}", userId);
            } catch (RestClientException fallbackEx) {
                throw new ResourceNotFoundException("Failed to connect to Identity service for user id: " + userId, fallbackEx);
            }
        }
    }

    private UserDTO fetchFromPath(String path, Long userId) {
        return restClient.get()
                .uri(path, userId)
                .retrieve()
                .onStatus(HttpStatusCode::is4xxClientError, (req, res) -> {
                    throw new ResourceNotFoundException("User not found with id: " + userId);
                })
                .onStatus(HttpStatusCode::is5xxServerError, (req, res) -> {
                    throw new ResourceNotFoundException("Identity service is unavailable for user id: " + userId);
                })
                .body(UserDTO.class);
    }
}
