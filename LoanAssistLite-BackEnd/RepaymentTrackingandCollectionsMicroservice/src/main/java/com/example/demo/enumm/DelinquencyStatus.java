package com.example.demo.enumm;

import com.example.demo.exception.InvalidStatusException;
import com.fasterxml.jackson.annotation.JsonCreator;

public enum DelinquencyStatus {
    ACTIVE,
    RESOLVED,
    CLOSED,
    DEFAULTED;

    @JsonCreator
    public static DelinquencyStatus fromString(String value) {
        try {
            return DelinquencyStatus.valueOf(value.toUpperCase());
        } catch (Exception e) {
            throw new InvalidStatusException();
        }
    }
}
