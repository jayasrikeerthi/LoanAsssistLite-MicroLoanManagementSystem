package com.example.demo.audit;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.METHOD) // Restricts usage of this annotation to methods only.
// You cannot put @AuditableAction on a class or field — only on a method.

@Retention(RetentionPolicy.RUNTIME) // Specifies that the annotation is available at runtime.
public @interface AuditableAction { // declares the new annotation type AuditableAction
    String action(); // required element for Annotation
    String resource(); //  required element for Annotation
}
