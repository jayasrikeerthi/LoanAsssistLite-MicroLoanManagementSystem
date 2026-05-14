package com.example.demo.audit;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.AfterThrowing;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;

@Aspect
@Component
public class AuditAspect {

    private static final Logger LOGGER = LoggerFactory.getLogger(AuditAspect.class);

    @Autowired
    private AuditPublisher auditPublisher;

    @AfterReturning("@annotation(auditableAction)")
    public void auditAfterSuccess(JoinPoint joinPoint, AuditableAction auditableAction) {
        try {
            Long userId = extractUserId();
            AuditEvent event = new AuditEvent(
                    userId,
                    auditableAction.action(),
                    auditableAction.resource(),
                    "Method: " + joinPoint.getSignature().getName() + " - Success"
            );
            auditPublisher.publishAuditEvent(event);
        } catch (Exception e) {
            LOGGER.error("Error auditing success: {}", e.getMessage(), e);
        }
    }

    @AfterThrowing(pointcut = "@annotation(auditableAction)", throwing = "ex")
    public void auditAfterFailure(JoinPoint joinPoint, AuditableAction auditableAction, Exception ex) {
        try {
            Long userId = extractUserId();
            AuditEvent event = new AuditEvent(
                    userId,
                    auditableAction.action(),
                    auditableAction.resource(),
                    "Method: " + joinPoint.getSignature().getName() + " - Failed: " + ex.getMessage()
            );
            auditPublisher.publishAuditEvent(event);
        } catch (Exception e) {
            LOGGER.error("Error auditing failure: {}", e.getMessage(), e);
        }
    }

    private Long extractUserId() {
        ServletRequestAttributes attributes =
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();

        if (attributes != null) {
            HttpServletRequest request = attributes.getRequest();
            String userIdHeader = request.getHeader("X-User-Id");
            if (userIdHeader != null && !userIdHeader.isBlank()) {
                try {
                    return Long.parseLong(userIdHeader);
                } catch (NumberFormatException ignored) {
                }
            }
        }

        return auditPublisher.getDefaultUserId();
    }
}
