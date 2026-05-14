package com.example.demo.exception;

public class KpiNotFoundException extends RuntimeException {
    public KpiNotFoundException(String message) {
        super(message);
    }
}
