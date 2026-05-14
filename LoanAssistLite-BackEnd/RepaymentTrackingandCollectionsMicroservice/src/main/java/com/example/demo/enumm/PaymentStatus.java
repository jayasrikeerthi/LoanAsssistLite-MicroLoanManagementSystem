package com.example.demo.enumm;

import com.example.demo.exception.InvalidStatusException;
import com.fasterxml.jackson.annotation.JsonCreator;

public enum PaymentStatus {
    INITIATED,
    SUCCESS,
    FAILED,
    PENDING,
    CANCELLED;

    @JsonCreator
    public static PaymentStatus fromString(String value) {
        try {
            return PaymentStatus.valueOf(value.toUpperCase());
        } catch (Exception e) {
            throw new InvalidStatusException();
        }
    }
}