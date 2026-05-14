package com.example.demo.exception;

public class InvalidBigDecimalException extends RuntimeException {
    public InvalidBigDecimalException(String fieldName) {
        super("Field '" + fieldName + "' must be a numeric (BigDecimal) value.");
    }
}