package com.example.demo.exception;

public class ValidationException extends RuntimeException {

    public ValidationException() {
        super("Validation failed");
    }

    public ValidationException(String message) {
        super(message);
    }
}