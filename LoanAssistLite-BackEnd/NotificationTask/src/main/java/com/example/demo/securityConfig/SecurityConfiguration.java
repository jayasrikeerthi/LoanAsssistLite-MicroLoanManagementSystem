package com.example.demo.securityConfig;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.util.Arrays;

@Configuration
public class SecurityConfiguration {

    private final JwtFilter jwtFilter;
    private final Environment environment;

    @Autowired
    public SecurityConfiguration(JwtFilter jwtFilter, Environment environment) {
        this.jwtFilter = jwtFilter;
        this.environment = environment;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        boolean isDevProfile = Arrays.asList(environment.getActiveProfiles()).contains("dev");

        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> {
                // Public endpoints (all loanAssistLite endpoints from all modules)
                auth.requestMatchers("/loanAssistLite/notifications/**").permitAll();
                auth.requestMatchers("/loanAssistLite/tasks/**").permitAll();
                auth.requestMatchers("/loanAssistLite/decisions/**").permitAll();
                auth.requestMatchers("/loanAssistLite/exceptions/**").permitAll();
                auth.requestMatchers("/loanAssistLite/underwriting-checklists/**").permitAll();
                auth.requestMatchers("/loanAssistLite/document/**").permitAll();
                auth.requestMatchers("/loanAssistLite/pricing-Versions/**").permitAll();
                auth.requestMatchers("/loanAssistLite/products/**").permitAll();
                auth.requestMatchers("/loanAssistLite/AuditLog/**").permitAll();
                auth.requestMatchers("/loanAssistLite/auth/**").permitAll();
                auth.requestMatchers("/loanAssistLite/users/**").permitAll();
                auth.requestMatchers("/loanAssistLite/api/payments/**").permitAll();
                auth.requestMatchers("/loanAssistLite/api/delinquency-records/**").permitAll();
                auth.requestMatchers("/loanAssistLite/api/collection-actions/**").permitAll();

                // (Removed unrelated /LoanAssist/... patterns; only /loanAssistLite/... and required open endpoints remain)

                // Role-protected endpoints
                auth.requestMatchers("/loanAssistLite/audit/**").hasAnyRole("Auditor","Admin");
                auth.requestMatchers("/loanAssistLite/kyc/**").hasAnyRole("LoanOfficer","Manager","Admin");
                auth.requestMatchers("/loanAssistLite/applicants/**").hasAnyRole("Applicant","LoanOfficer","Manager","Admin");
                auth.requestMatchers("/loanAssistLite/application/**").hasAnyRole("Applicant","LoanOfficer","Underwriter","Manager","Admin");
                auth.requestMatchers("/loanAssistLite/api/kpi/**").hasAnyRole("Admin");

                // Everything else requires authentication
                auth.anyRequest().authenticated();
            })
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
