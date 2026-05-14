package com.example.demo.exception;

public class InvalidEnumException extends RuntimeException {
    public InvalidEnumException(String fieldName, String allowed) {
        super("Invalid value for field '" + fieldName +
              "'. Allowed values are: " + allowed);
    }
}
