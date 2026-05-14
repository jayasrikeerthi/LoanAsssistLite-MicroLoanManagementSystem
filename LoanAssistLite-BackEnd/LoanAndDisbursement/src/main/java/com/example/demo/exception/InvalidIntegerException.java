package com.example.demo.exception;

public class InvalidIntegerException extends RuntimeException {
    public InvalidIntegerException(String fieldName) {
        super("Field '" + fieldName + "' must be an integer value.");
    }
}
