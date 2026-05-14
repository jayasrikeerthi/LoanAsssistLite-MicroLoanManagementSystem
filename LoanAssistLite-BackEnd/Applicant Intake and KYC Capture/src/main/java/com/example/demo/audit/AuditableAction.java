package com.example.demo.audit;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.METHOD) // Restricts usage of this annotation to methods only.
@Retention(RetentionPolicy.RUNTIME) // Ensures the annotation is available at runtime.
public @interface AuditableAction {
    String action();
    String resource();
}
