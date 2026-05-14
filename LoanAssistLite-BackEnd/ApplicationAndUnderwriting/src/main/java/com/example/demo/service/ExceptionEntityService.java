package com.example.demo.service;

import java.util.List;
import com.example.demo.dto.ExceptionDTO;

public interface ExceptionEntityService {

    ExceptionDTO createException(ExceptionDTO dto);
    ExceptionDTO getExceptionById(Long id);
    List<ExceptionDTO> getAllExceptions();
    ExceptionDTO updateException(Long id, ExceptionDTO dto);
    void deleteException(Long id);
}