package com.example.demo.exception;

public class InvalidNotificationDataException extends RuntimeException {

    public InvalidNotificationDataException(String message) {
        super(message);
    }

    public InvalidNotificationDataException(String message, Throwable cause) {
        super(message, cause);
    }
}
