package com.example.demo.audit;

import java.time.LocalDateTime;

public class AuditEvent {
    private Long userId;
    private String action;
    private String resource;
    private String details;
    private LocalDateTime timestamp;

    public AuditEvent() {
        this.timestamp = LocalDateTime.now();
    }

    public AuditEvent(Long userId, String action, String resource, String details) {
        this.userId = userId;
        this.action = action;
        this.resource = resource;
        this.details = details;
        this.timestamp = LocalDateTime.now();
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getResource() {
        return resource;
    }

    public void setResource(String resource) {
        this.resource = resource;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    @Override
    public String toString() {
        return "AuditEvent{" +
                "userId=" + userId +
                ", action='" + action + '\'' +
                ", resource='" + resource + '\'' +
                ", details='" + details + '\'' +
                ", timestamp=" + timestamp +
                '}';
    }
}
