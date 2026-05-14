package com.example.demo.exception;

public class InvalidReportDataException extends RuntimeException {
    public InvalidReportDataException(String message) { super(message); }
}