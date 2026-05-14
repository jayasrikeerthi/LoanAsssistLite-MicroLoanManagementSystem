package com.example.demo.repository;

import static org.assertj.core.api.Assertions.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import com.example.demo.entities.ExceptionEntity;

@DataJpaTest
class ExceptionRepoTest {

    @Autowired
    private ExceptionRepo exceptionRepo;

    private ExceptionEntity entity;

    @BeforeEach
    void setUp() {
        entity = new ExceptionEntity();
        entity.setExceptionCode("ERR_001");
        entity.setExceptionMessage("Something went wrong");
        entity.setSourceService("DECISION-SERVICE");
        entity.setCreatedAt(LocalDateTime.of(2024, 1, 10, 10, 0));
    }

    // Test 1
    @Test
    void save_andFindById_returnsEntity() {
        ExceptionEntity saved = exceptionRepo.save(entity);
        Optional<ExceptionEntity> found = exceptionRepo.findById(saved.getExceptionId());
        assertThat(found).isPresent();
        assertThat(found.get().getExceptionCode()).isEqualTo("ERR_001");
    }

    // Test 2
    @Test
    void findAll_returnsSavedEntities() {
        exceptionRepo.save(entity);
        List<ExceptionEntity> all = exceptionRepo.findAll();
        assertThat(all).hasSize(1);
    }

    // Test 3
    @Test
    void deleteById_removesEntity() {
        ExceptionEntity saved = exceptionRepo.save(entity);
        exceptionRepo.deleteById(saved.getExceptionId());
        assertThat(exceptionRepo.findById(saved.getExceptionId())).isEmpty();
    }

    // Test 4
    @Test
    void existsById_returnsTrue_afterSave() {
        ExceptionEntity saved = exceptionRepo.save(entity);
        assertThat(exceptionRepo.existsById(saved.getExceptionId())).isTrue();
    }

    // Test 5
    @Test
    void findById_notFound_returnsEmpty() {
        Optional<ExceptionEntity> found = exceptionRepo.findById(9999L);
        assertThat(found).isEmpty();
    }

    // Test 6
    @Test
    void save_multipleEntities_returnsCorrectCount() {
        ExceptionEntity e2 = new ExceptionEntity();
        e2.setExceptionCode("ERR_002");
        e2.setExceptionMessage("Another error");
        e2.setSourceService("UNDERWRITING-SERVICE");
        e2.setCreatedAt(LocalDateTime.now());

        exceptionRepo.save(entity);
        exceptionRepo.save(e2);

        assertThat(exceptionRepo.findAll()).hasSize(2);
        assertThat(exceptionRepo.count()).isEqualTo(2L);
    }
}
