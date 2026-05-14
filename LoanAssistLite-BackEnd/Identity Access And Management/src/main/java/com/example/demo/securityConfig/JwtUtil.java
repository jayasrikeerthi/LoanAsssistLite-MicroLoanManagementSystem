package com.example.demo.securityConfig;

import java.util.Date;
import java.util.List;

import io.jsonwebtoken.*; // JwtBuilder, Jwts, Claims - used to create and parse JWTs
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;
@Component
public class JwtUtil {

    @Value("${jwt.secret}") // reads the jwt.secret from the configuration file.
    private String secret; // stores it in variable secret 

    public String generateToken(String username, String role) {
        return generateToken(username, role, null);
    }

    public String generateToken(String username, String role, Long userId) {
        JwtBuilder builder = Jwts.builder()
                .setSubject(username)
                .claim("roles", List.of(role))
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 10));

        if (userId != null) {
            builder.claim("userId", userId);
        }

        return builder
                .signWith(SignatureAlgorithm.HS256, secret) // Signs the token using HMAC-SHA256 and the secret key.
                .compact(); // finalizes and returns the JWT string
    }
  
    // once the token is generated if you want to fetch the api we need to extract username and role
    public String extractUsername(String token) {
    return Jwts.parser() // creates a parser to read and validate the JWT - it decode the  password
            .setSigningKey(secret) // sets the secret key used to sign the token, so it can be verified
            .parseClaimsJws(token) // parses the token into 3 parts - 1. header, 2. payload 3. sign - secretkey
            .getBody()  //it gives te userIfo - issue date, expire date 
            .getSubject(); // It  is the username
}

    public List<String> extractRoles(String token) {
        return Jwts.parser()
                .setSigningKey(secret)
                .parseClaimsJws(token)
                .getBody()
                .get("roles", List.class);
    }
}