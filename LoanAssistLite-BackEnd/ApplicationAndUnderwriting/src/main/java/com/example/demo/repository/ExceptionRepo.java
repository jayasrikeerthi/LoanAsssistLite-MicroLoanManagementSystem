package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demo.entities.ExceptionEntity;

public interface ExceptionRepo extends JpaRepository<ExceptionEntity, Long> {
}