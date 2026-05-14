package com.example.demo.repository;

import static org.assertj.core.api.Assertions.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import com.example.demo.entities.UnderwritingChecklist;

@DataJpaTest
class UnderwritingChecklistRepoTest {

    @Autowired
    private UnderwritingChecklistRepo repo;

    private UnderwritingChecklist checklist;

    @BeforeEach
    void setUp() {
        checklist = new UnderwritingChecklist();
        checklist.setApplicationId(10L);
        checklist.setItem("Credit Score Check");
        checklist.setStatus("APPROVED");
        checklist.setReviewedBy(5L);
        checklist.setReviewedAt(LocalDateTime.of(2024, 1, 10, 10, 0));
        checklist.setNotes("All clear");
    }

    // Test 1
    @Test
    void save_andFindById_returnsEntity() {
        UnderwritingChecklist saved = repo.save(checklist);
        Optional<UnderwritingChecklist> found = repo.findById(saved.getChecklistId());
        assertThat(found).isPresent();
        assertThat(found.get().getItem()).isEqualTo("Credit Score Check");
        assertThat(found.get().getApplicationId()).isEqualTo(10L);
    }

    // Test 2
    @Test
    void findByApplicationId_success_returnsMatchingItems() {
        repo.save(checklist);
        List<UnderwritingChecklist> result = repo.findByApplicationId(10L);
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getStatus()).isEqualTo("APPROVED");
    }

    // Test 3
    @Test
    void findByApplicationId_returnsEmptyForUnknownId() {
        repo.save(checklist);
        List<UnderwritingChecklist> result = repo.findByApplicationId(999L);
        assertThat(result).isEmpty();
    }

    // Test 4
    @Test
    void findAll_returnsSavedEntities() {
        UnderwritingChecklist c2 = new UnderwritingChecklist();
        c2.setApplicationId(11L);
        c2.setItem("Income Verification");
        c2.setStatus("PENDING");
        c2.setReviewedAt(LocalDateTime.now());
        repo.save(checklist);
        repo.save(c2);
        List<UnderwritingChecklist> all = repo.findAll();
        assertThat(all).hasSize(2);
    }

    // Test 5
    @Test
    void deleteById_removesEntity() {
        UnderwritingChecklist saved = repo.save(checklist);
        repo.deleteById(saved.getChecklistId());
        assertThat(repo.findById(saved.getChecklistId())).isEmpty();
    }

    // Test 6
    @Test
    void save_multipleWithSameApplicationId_returnsAll() {
        UnderwritingChecklist c2 = new UnderwritingChecklist();
        c2.setApplicationId(10L);
        c2.setItem("Income Verification");
        c2.setStatus("PENDING");
        c2.setReviewedAt(LocalDateTime.now());
        repo.save(checklist);
        repo.save(c2);
        List<UnderwritingChecklist> result = repo.findByApplicationId(10L);
        assertThat(result).hasSize(2);
        assertThat(result).extracting(UnderwritingChecklist::getApplicationId)
                .containsOnly(10L);
    }
}
