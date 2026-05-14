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

@Aspect
@Component
public class AuditAspect {

    private final AuditPublisher auditPublisher;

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
            result = joinPoint.proceed();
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
            Method method = source.getClass().getMethod(getterName);
            Object value = method.invoke(source);
            if (value instanceof Number number) {
                return number.longValue();
            }
            return null;
        } catch (Exception ex) {
            return null;
        }
    }

    private String buildDetails(ProceedingJoinPoint joinPoint, boolean success, String errorMessage) {
        String methodName = joinPoint.getSignature().getName();
        String argsText = Arrays.stream(joinPoint.getArgs())
                .map(this::safeArgToString)
                .collect(Collectors.joining(", "));

        String details = "method=" + methodName
                + " | status=" + (success ? "SUCCESS" : "FAILED")
                + " | args=[" + argsText + "]";

        if (!success && errorMessage != null) {
            details = details + " | error=" + errorMessage;
        }

        return details;
    }

    private String safeArgToString(Object arg) {
        if (arg == null) {
            return "null";
        }
        String text = String.valueOf(arg);
        return text.length() > 400 ? text.substring(0, 400) + "..." : text;
    }
}
