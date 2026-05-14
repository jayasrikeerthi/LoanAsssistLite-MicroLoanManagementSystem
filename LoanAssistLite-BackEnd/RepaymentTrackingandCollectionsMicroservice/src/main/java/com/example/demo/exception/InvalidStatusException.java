package com.example.demo.exception;

public class InvalidStatusException extends RuntimeException {

    public InvalidStatusException() {
        super("Invalid status value provided. Please check the allowed status values.");
    }
}