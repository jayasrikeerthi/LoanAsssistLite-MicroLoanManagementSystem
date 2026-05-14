package com.example.demo.exception;

public class InvalidDateException extends RuntimeException {
    public InvalidDateException(String fieldName) {
        super("Field '" + fieldName + "' must be in yyyy-MM-dd format.");
    }
}
