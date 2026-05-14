package com.example.demo.audit;

import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.stream.Collectors;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import jakarta.servlet.http.HttpServletRequest;

@Aspect // Declares this class as an Aspect (part of Spring AOP).
@Component
public class AuditAspect {

    private final AuditPublisher auditPublisher; // Used to publish audit events to the audit service.

    @Value("${audit.default-user-id:1}")
    private Long defaultUserId;

    public AuditAspect(AuditPublisher auditPublisher) {
        this.auditPublisher = auditPublisher;
    }

    @Around("@annotation(auditableAction)")
    public Object around(ProceedingJoinPoint joinPoint, AuditableAction auditableAction) throws Throwable {
        boolean success = false;
        String error = null;
        Object result = null;

        try {
            result = joinPoint.proceed(); // // Executes the actual method
            success = true;
            return result;
        } catch (Throwable ex) {
            error = ex.getMessage();
            throw ex;
        } finally {
            Long actorUserId = resolveUserId(joinPoint.getArgs());
            String details = buildDetails(joinPoint, success, error);

            String action = success
                    ? auditableAction.action()
                    : auditableAction.action() + "_FAILED";

            auditPublisher.publish(
                    new AuditEvent(actorUserId, action, auditableAction.resource(), details));
        }
    }

    private Long resolveUserId(Object[] args) {
        Long fromHeader = resolveUserIdFromHeader();
        if (fromHeader != null) {
            return fromHeader;
        }

        for (Object arg : args) {
            Long fromArg = extractLongProperty(arg, "getUploadedBy");
            if (fromArg != null) {
                return fromArg;
            }
        }

        for (Object arg : args) {
            Long fromArg = extractLongProperty(arg, "getVerifiedBy");
            if (fromArg != null) {
                return fromArg;
            }
        }

        return defaultUserId;
    }

    private Long resolveUserIdFromHeader() {
        RequestAttributes attributes = RequestContextHolder.getRequestAttributes();
        if (!(attributes instanceof ServletRequestAttributes servletRequestAttributes)) {
            return null;
        }

        HttpServletRequest request = servletRequestAttributes.getRequest();
        String header = request.getHeader("X-User-Id");
        if (header == null || header.isBlank()) {
            return null;
        }

        try {
            return Long.parseLong(header.trim());
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private Long extractLongProperty(Object source, String getterName) {
        if (source == null) {
            return null;
        }

        try {
            Method getter = source.getClass().getMethod(getterName);
            Object value = getter.invoke(source);
            return (value instanceof Long) ? (Long) value : null;
        } catch (Exception ex) {
            return null;
        }
    }

    private String buildDetails(ProceedingJoinPoint joinPoint, boolean success, String error) {
        String args = Arrays.stream(joinPoint.getArgs())
                .map(arg -> arg != null ? arg.getClass().getSimpleName() : "null")
                .collect(Collectors.joining(","));

        if (success) {
            return "Method: " + joinPoint.getSignature().getName() + ", Args: [" + args + "]";
        } else {
            return "Method: " + joinPoint.getSignature().getName() + ", Args: [" + args + "], Error: " + error;
        }
    }
}
