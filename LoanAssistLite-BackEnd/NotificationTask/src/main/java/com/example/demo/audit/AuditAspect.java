package com.example.demo.audit;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.After;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@Aspect
@Component
public class AuditAspect {

    private static final Logger LOGGER = LoggerFactory.getLogger(AuditAspect.class);

    @Autowired
    private AuditPublisher auditPublisher;

    @Value("${audit.default-user-id:1}")
    private Long defaultUserId;

    @After("@annotation(auditableAction)")
    public void auditAction(JoinPoint joinPoint, AuditableAction auditableAction) {
        try {
            Long userId = extractUserId();
            String action = auditableAction.action();
            String resource = auditableAction.resource();
            String methodName = joinPoint.getSignature().getName();
            String details = String.format("Method: %s, Args: %s", methodName, formatArgs(joinPoint.getArgs()));

            AuditEvent event = new AuditEvent(userId, action, resource, details);
            auditPublisher.publish(event);
        } catch (Exception ex) {
            LOGGER.error("Error during audit logging", ex);
            // Don't rethrow — audit failure shouldn't stop the main action
        }
    }

    private Long extractUserId() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated()) {
                // Try to extract userId from principal if available
                Object principal = authentication.getPrincipal();
                if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
                    String username = ((org.springframework.security.core.userdetails.UserDetails) principal).getUsername();
                    try {
                        return Long.parseLong(username);
                    } catch (NumberFormatException e) {
                        // Username is not a number, use default
                        return defaultUserId;
                    }
                }
            }
        } catch (Exception ex) {
            LOGGER.debug("Could not extract userId from authentication", ex);
        }
        return defaultUserId;
    }

    private String formatArgs(Object[] args) {
        if (args == null || args.length == 0) {
            return "[]";
        }
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < args.length; i++) {
            if (i > 0) sb.append(", ");
            Object arg = args[i];
            sb.append(arg != null ? arg.getClass().getSimpleName() : "null");
        }
        sb.append("]");
        return sb.toString();
    }
}
