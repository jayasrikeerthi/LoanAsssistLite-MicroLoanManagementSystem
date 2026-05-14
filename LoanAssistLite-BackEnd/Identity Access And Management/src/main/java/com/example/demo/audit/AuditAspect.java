package com.example.demo.audit;

import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;

@Aspect // Marks this class as an AOP aspect 
@Component
public class AuditAspect {

    private final AuditPublisher auditPublisher; //Used to publish audit events 
    
    @Autowired(required = false)
    private UserRepository userRepository; // Optional injection to look up users by email if needed.

    @Value("${audit.default-user-id:1}") // Fallback user ID (defaults to 1) if no user can be resolved.
    private Long defaultUserId;

    public AuditAspect(AuditPublisher auditPublisher) {  // Injects the AuditPublisher.
        this.auditPublisher = auditPublisher;
    }

    @Around("@annotation(auditableAction)") //  Runs before and after any method annotated with @AuditableAction.
    // auditableAction → Gives access to the annotation’s values (action, resource)
    // joinPoint ->  Represents the intercepted method call., 
    public Object around(ProceedingJoinPoint joinPoint, AuditableAction auditableAction) throws Throwable { 
        boolean success = false;
        String error = null;
        Object result = null;

        try {
            result = joinPoint.proceed(); // run the actual method
            success = true;
            return result;
        } catch (Throwable ex) {
            error = ex.getMessage();
            throw ex; // rethrow exception so method still fails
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

    //  Gets authenticated user’s email from Spring Security.
    private Long resolveUserIdFromSecurityContext() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null) {
            String email = authentication.getName();  // This will be the email (subject from JWT)
            if (email != null && userRepository != null) {
                List<User> users = userRepository.findAllByEmailIgnoreCase(email);
                if (!users.isEmpty()) {
                    return users.get(0).getUserId();
                }
            }
        }
        return null;
    }
    
    // Reads X-User-Id header.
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
    
    // Uses reflection to call a getter method dynamically.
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
    
    // Builds a string with method name, argument types, and error message if failed.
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

    private Long resolveUserId(Object[] args) {
        // 1. Try to get from X-User-Id header (API Gateway)
        Long fromHeader = resolveUserIdFromHeader();
        if (fromHeader != null) {
            return fromHeader;
        }

        // 2. Try to extract from User object parameter (for signup/login)
        for (Object arg : args) {
            if (arg instanceof User) {
                User user = (User) arg;
                Long userId = user.getUserId();
                if (userId != null && userId > 0) {
                    return userId;
                }
                // If User object has email but no userId, lookup by email
                String email = user.getEmail();
                if (email != null && userRepository != null) {
                    List<User> users = userRepository.findAllByEmailIgnoreCase(email);
                    if (!users.isEmpty()) {
                        return users.get(0).getUserId();
                    }
                }
            }
        }

        // 3. Try to extract from getUploadedBy
        for (Object arg : args) {
            Long fromArg = extractLongProperty(arg, "getUploadedBy");
            if (fromArg != null) {
                return fromArg;
            }
        }

        // 4. Try to extract from getVerifiedBy
        for (Object arg : args) {
            Long fromArg = extractLongProperty(arg, "getVerifiedBy");
            if (fromArg != null) {
                return fromArg;
            }
        }

        // 5. Extracts email from Spring Security authentication.
        Long fromSecurityContext = resolveUserIdFromSecurityContext();
        if (fromSecurityContext != null) {
            return fromSecurityContext;
        }

        // 6. Fall back to default
        return defaultUserId;
    }

}