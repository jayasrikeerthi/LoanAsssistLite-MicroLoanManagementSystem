package com.example.demo.exception;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import tools.jackson.databind.exc.InvalidFormatException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessRuleViolationException.class)
    public ResponseEntity<Map<String, String>> handleBusinessRuleViolation(
            BusinessRuleViolationException ex) {

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", ex.getMessage());

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleJsonErrors(
            HttpMessageNotReadableException ex) {

        Map<String, String> response = new LinkedHashMap<>();

        Throwable cause = ex.getCause();

        if (cause instanceof InvalidFormatException ife) {

            Class<?> targetType = ife.getTargetType();

            // ✅ ENUM
            if (targetType.isEnum()) {
                response.put(
                    "message",
                    "Invalid enum value. Please provide a valid status."
                );
            }
            // ✅ BIGDECIMAL
            else if (targetType.getSimpleName().equals("BigDecimal")) {
                response.put(
                    "message",
                    "Invalid amount format. Please enter a valid decimal number."
                );
            }
            // ✅ INTEGER / LONG
            else if (targetType == Integer.class || targetType == Long.class) {
                response.put(
                    "message",
                    "Invalid number format. Please enter a valid integer value."
                );
            }
            // ✅ DATE
            else if (targetType.getSimpleName().contains("LocalDate")) {
                response.put(
                    "message",
                    "Invalid date format. Please use yyyy-MM-dd format."
                );
            }
            else {
                response.put(
                    "message",
                    "Invalid value provided for request field."
                );
            }

        } else {
            response.put("message", "Invalid request payload");
        }

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }
}
