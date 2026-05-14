package com.example.demo.securityConfig;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfiguration {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(); // hashing algorithm for storing passwords securely.
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable()) // Disabled because we use JWT
            .authorizeHttpRequests(auth -> auth
                // Public auth endpoints
                .requestMatchers("/loanAssistLite/auth/**").permitAll()
                // Gateway-proxied IAM APIs (authorization is handled at API Gateway)
                .requestMatchers("/loanAssistLite/users/**", "/loanAssistLite/auditlog/**").permitAll()

                // Keep remaining endpoints open for local development
                .anyRequest().permitAll()
            );

        return http.build();
    }
}