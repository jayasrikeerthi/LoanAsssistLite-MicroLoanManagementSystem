package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Application;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    List<Application> findByStatus(String status);

    List<Application> findByProductId(Long productId);

    List<Application> findByApplicant_ApplicantId(Long applicantId);
}
