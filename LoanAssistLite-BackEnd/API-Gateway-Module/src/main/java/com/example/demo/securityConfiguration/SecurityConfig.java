package com.example.demo.securityConfiguration;
 
import java.util.ArrayList;
import java.util.List;
import java.nio.charset.StandardCharsets;

import org.springframework.context.annotation.Bean;

import org.springframework.context.annotation.Configuration;

import org.springframework.core.convert.converter.Converter;

import org.springframework.http.HttpMethod;

import org.springframework.http.HttpStatus;

import org.springframework.http.MediaType;

import org.springframework.http.server.reactive.ServerHttpResponse;

import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;

import org.springframework.security.config.web.server.ServerHttpSecurity;

import org.springframework.security.core.GrantedAuthority;

import org.springframework.security.core.authority.SimpleGrantedAuthority;

import org.springframework.security.oauth2.jwt.Jwt;

import org.springframework.security.oauth2.jwt.NimbusReactiveJwtDecoder;

import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

import org.springframework.security.core.context.ReactiveSecurityContextHolder;

import org.springframework.security.web.server.SecurityWebFilterChain;

import org.springframework.security.authentication.AbstractAuthenticationToken;

import org.springframework.web.server.WebFilter;

import javax.crypto.spec.SecretKeySpec;

import java.util.Base64;

import reactor.core.publisher.Mono;
 
@Configuration

@EnableWebFluxSecurity

public class SecurityConfig {
 
    // Shared secret key with IAM service for JWT validation

    private static final String JWT_SECRET = "secretkeysecretkeysecretkeysecretkeysecretkeysecretkey";
 
    @Bean

    public ReactiveJwtDecoder jwtDecoder() {

        String paddedSecret = JWT_SECRET + "=".repeat((4 - (JWT_SECRET.length() % 4)) % 4);

        byte[] decodedSecret = Base64.getDecoder().decode(paddedSecret);

        SecretKeySpec keySpec = new SecretKeySpec(

            decodedSecret,

            0, 

            decodedSecret.length,

            "HmacSHA256"

        );

        return NimbusReactiveJwtDecoder.withSecretKey(keySpec).build();

    }
 
    @Bean

    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http) {
 
        http

            .csrf(ServerHttpSecurity.CsrfSpec::disable)
 
            .authorizeExchange(auth -> auth
 
                // ========================================================

                // PUBLIC ENDPOINTS — No authentication required

                // ========================================================

                .pathMatchers("/loanAssistLite/auth/**").permitAll()
 
                // ========================================================

                // IAM SERVICE — User Management (/loanAssistLite/users/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/users/add")

                    .hasAnyRole("ADMIN", "APPLICANT")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/users/all")

                    .hasAnyRole("ADMIN")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/users/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/users/update/**")

                    .hasAnyRole("ADMIN")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/users/delete/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // IAM SERVICE — Audit Logs (/loanAssistLite/AuditLog/**)

                // AuditLog/new is called internally by other services

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/AuditLog/new")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER", "APPLICANT", "AUDITOR")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/AuditLog/**")

                    .hasAnyRole("ADMIN", "AUDITOR")
 
                // ========================================================

                // LOAN PRODUCT CATALOG — Products (/loanAssistLite/products/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/products/createProducts")

                    .hasAnyRole("ADMIN")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/products/update/**")

                    .hasAnyRole("ADMIN")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/products/delete/**")

                    .hasAnyRole("ADMIN")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/products/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER", "APPLICANT")
 
                // ========================================================

                // LOAN PRODUCT CATALOG — Pricing Versions (/loanAssistLite/pricing-Versions/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/pricing-Versions/createPricing-Versions")

                    .hasAnyRole("ADMIN")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/pricing-Versions/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER", "APPLICANT")
 
                // ========================================================

                // APPLICANT INTAKE — Applicants (/loanAssistLite/Applicant/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/Applicant/newApplicant")

                    .hasAnyRole("APPLICANT", "ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/Applicant/allApplicants")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/Applicant/applicantId/**")

                    .hasAnyRole("APPLICANT", "ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/Applicant/update/**")

                    .hasAnyRole("APPLICANT", "ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/Applicant/delete/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/Applicant/updatestatus/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/Applicant/verify/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")
 
                // ========================================================

                // KYC CAPTURE — KYC Documents (/loanAssistLite/kyc/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/kyc/upload", "/kyc/upload")

                    .hasAnyRole("APPLICANT", "ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/kyc/**", "/kyc/**")

                    .hasAnyRole("APPLICANT", "ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/kyc/*/verify", "/loanAssistLite/kyc/*/reject",

                                             "/kyc/*/verify", "/kyc/*/reject")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/kyc/delete/**", "/kyc/delete/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")
 
                // ========================================================

                // APPLICANT INTAKE — Loan Applications (/loanAssistLite/applications/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/applications/newApplication")

                    .hasAnyRole("APPLICANT", "ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/applications/allApplications")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/applications/**")

                    .hasAnyRole("APPLICANT", "ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/applications/update/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/applications/*/submit")

                    .hasAnyRole("APPLICANT", "ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/applications/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // DOCUMENT SERVICE — Documents (/loanAssistLite/document/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/document/createDocument")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/document/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PATCH, "/loanAssistLite/document/updateDocumentStatus/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/document/deleteDocument/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // LOAN & DISBURSEMENT — Loans (/loanAssistLite/loans/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/loans/new")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/loans/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/loans/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/loans/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // LOAN & DISBURSEMENT — Disbursements (/LoanAssistLite/disbursements/**)

                // Note: case-sensitive prefix is /LoanAssistLite (capital L)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/disbursements/new")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/disbursements/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/disbursements/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/disbursements/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // LOAN & DISBURSEMENT — Repayment Schedules (/loanAssistLite/schedules/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/schedules/new")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/schedules/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/schedules/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/schedules/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // APPLICATION & UNDERWRITING — Underwriting Checklists

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/underwriting-checklists/**")

                    .hasAnyRole("ADMIN", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/underwriting-checklists/**")

                    .hasAnyRole("ADMIN", "UNDERWRITER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/underwriting-checklists/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/underwriting-checklists/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // APPLICATION & UNDERWRITING — Decisions (/loanAssistLite/decisions/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/decisions/createDecisions")

                    .hasAnyRole("ADMIN", "UNDERWRITER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/decisions/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/decisions/**")

                    .hasAnyRole("ADMIN", "UNDERWRITER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/decisions/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // APPLICATION & UNDERWRITING — Exception Records (/loanAssistLite/exceptions/**)

                // Only ADMIN can create/update/delete; ADMIN + UNDERWRITER + LOANOFFICER can view

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/exceptions/createExceptions")

                    .hasAnyRole("ADMIN", "UNDERWRITER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/exceptions/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/exceptions/**")

                    .hasAnyRole("ADMIN", "UNDERWRITER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/exceptions/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // REPAYMENT & COLLECTIONS — Payments (/loanAssistLite/api/payments/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/api/payments/createPayment")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/api/payments/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/api/payments/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/api/payments/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // REPAYMENT & COLLECTIONS — Delinquency Records (/loanAssistLite/api/delinquency-records/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/api/delinquency-records/createDelinquencyRecord")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/api/delinquency-records/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/api/delinquency-records/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/api/delinquency-records/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // REPAYMENT & COLLECTIONS — Collection Actions (/loanAssistLite/api/collection-actions/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/api/collection-actions/createCollectionAction")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/api/collection-actions/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/api/collection-actions/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/api/collection-actions/**")

                    .hasAnyRole("ADMIN")
 
                // ========================================================

                // NOTIFICATION TASK SERVICE — Notifications (/LoanAssist/api/notifications/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/notifications")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER", "APPLICANT")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/notifications/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/notifications/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER", "APPLICANT")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/notifications/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")
 
                // ========================================================

                // NOTIFICATION TASK SERVICE — Tasks (/LoanAssist/api/tasks/**, /LoanAssist/api/task/**)

                // ========================================================

                .pathMatchers(HttpMethod.POST, "/loanAssistLite/task/add")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.PUT, "/loanAssistLite/tasks/update/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.GET, "/loanAssistLite/tasks/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER", "UNDERWRITER")

                .pathMatchers(HttpMethod.DELETE, "/loanAssistLite/tasks/delete/**")

                    .hasAnyRole("ADMIN", "LOANOFFICER")
 
                // ========================================================

                // FALLBACK — Any other authenticated request

                // ========================================================

                .anyExchange().authenticated()

            )
 
            .exceptionHandling(ex -> ex

                .authenticationEntryPoint((exchange, authException) ->

                    writePlainText(

                        exchange.getResponse(),

                        HttpStatus.UNAUTHORIZED,

                        "Unauthorized: valid access token is required"

                    )

                )

                .accessDeniedHandler((exchange, deniedException) ->

                    writePlainText(

                        exchange.getResponse(),

                        HttpStatus.FORBIDDEN,

                        "Access denied: your role is not allowed to access this resource"

                    )

                )

            )
 
            // Validate JWT tokens using local HS256 secret key (same as IAM service)

            .oauth2ResourceServer(oauth2 ->

                oauth2.jwt(jwt -> 

                    jwt.jwtAuthenticationConverter(jwtAuthConverter())

                )

            );
 
        return http.build();

    }
 
    @Bean

    public WebFilter userIdHeaderForwardingFilter() {

        return (exchange, chain) -> ReactiveSecurityContextHolder.getContext()

                .map(securityContext -> securityContext.getAuthentication())

                .filter(authentication -> authentication instanceof JwtAuthenticationToken)

                .cast(JwtAuthenticationToken.class)

                .flatMap(jwtAuthenticationToken -> {

                    Object userIdClaim = jwtAuthenticationToken.getToken().getClaims().get("userId");

                    if (userIdClaim == null) {

                        return chain.filter(exchange);

                    }
 
                    String userId = String.valueOf(userIdClaim);

                    var mutatedRequest = exchange.getRequest().mutate()

                            .header("X-User-Id", userId)

                            .build();
 
                    return chain.filter(exchange.mutate().request(mutatedRequest).build());

                })

                .switchIfEmpty(chain.filter(exchange));

    }
 
    private Converter<Jwt, Mono<AbstractAuthenticationToken>> jwtAuthConverter() {

        return jwt -> {

            List<GrantedAuthority> authorities = new ArrayList<>();

            // Extract role from "role" claim (single role string from IAM service)

            String roleStr = jwt.getClaimAsString("role");

            if (roleStr != null && !roleStr.isEmpty()) {

                authorities.add(new SimpleGrantedAuthority("ROLE_" + roleStr.toUpperCase()));

            }

            // Fallback: try "roles" claim as array

            else {

                Object rolesObj = jwt.getClaim("roles");

                if (rolesObj instanceof List<?> roles) {

                    roles.forEach(role -> {

                        if (role instanceof String) {

                            authorities.add(new SimpleGrantedAuthority("ROLE_" + ((String) role).toUpperCase()));

                        }

                    });

                } else {

                    String rolesStr = jwt.getClaimAsString("roles");

                    if (rolesStr != null && !rolesStr.isEmpty()) {

                        authorities.add(new SimpleGrantedAuthority("ROLE_" + rolesStr.toUpperCase()));

                    }

                }

            }

            String principal = jwt.getSubject();

            AbstractAuthenticationToken token = new JwtAuthenticationToken(jwt, authorities, principal);

            return Mono.just(token);

        };

    }
 
    private Mono<Void> writePlainText(ServerHttpResponse response, HttpStatus status, String message) {

        response.setStatusCode(status);

        response.getHeaders().setContentType(MediaType.TEXT_PLAIN);

        byte[] bytes = message.getBytes(StandardCharsets.UTF_8);

        return response.writeWith(Mono.just(response.bufferFactory().wrap(bytes)));

    }

}
 