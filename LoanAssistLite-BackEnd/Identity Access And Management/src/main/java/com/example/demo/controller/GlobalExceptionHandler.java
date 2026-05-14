package com.example.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

@ControllerAdvice // Marks this class as a global exception handler.
// It applies to all controllers in your application, so you don’t need to repeat error-handling logic in each controller.
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class) // This method will catch any RuntimeException thrown in your controllers or services.
    public ResponseEntity<String> handleRuntimeException(RuntimeException ex)
    {
        String message = ex.getMessage();
        if (message != null && message.contains("not found"))
        {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(message);
        }
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(message);
    }
}
