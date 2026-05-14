package com.example.demo.exception;

public class AuditLogNotFoundException extends RuntimeException {

    public AuditLogNotFoundException(Long auditId) {
        super("Audit log not found with ID: " + auditId);
    }

    public AuditLogNotFoundException(String message) {
        super(message);
    }
}