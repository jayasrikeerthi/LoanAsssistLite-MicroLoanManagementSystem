package com.example.demo.exception;

public class UnauthorizedDocumentAccessException extends RuntimeException {
    public UnauthorizedDocumentAccessException(String message) {
        super(message);
    }
}
