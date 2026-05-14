package com.example.demo.repository;

import static org.assertj.core.api.Assertions.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;

import com.example.demo.entities.Decision;

@DataJpaTest
class DecisionRepoTest {

    @Autowired
    private DecisionRepo decisionRepo;

    @Autowired
    private TestEntityManager entityManager;

    private Decision decision;

    @BeforeEach
    void setUp() {
        decision = new Decision();
        decision.setApplicationId(10L);
        decision.setDecisionBy(5L);
        decision.setDecisionType("APPROVED");
        decision.setDecisionDate(LocalDate.of(2024, 1, 15));
        decision.setConditions("None");
        decision.setNotes("All good");
    }

    // Test 1
    @Test
    void save_andFindById_returnsEntity() {
        Decision saved = decisionRepo.save(decision);
        Optional<Decision> found = decisionRepo.findById(saved.getDecisionId());
        assertThat(found).isPresent();
        assertThat(found.get().getApplicationId()).isEqualTo(10L);
    }

    // Test 2
    @Test
    void findByApplicationId_success_returnsDecision() {
        decisionRepo.save(decision);
        Optional<Decision> found = decisionRepo.findByApplicationId(10L);
        assertThat(found).isPresent();
        assertThat(found.get().getDecisionType()).isEqualTo("APPROVED");
    }

    // Test 3
    @Test
    void findByApplicationId_notFound_returnsEmpty() {
        Optional<Decision> found = decisionRepo.findByApplicationId(999L);
        assertThat(found).isEmpty();
    }

    // Test 4
    @Test
    void findAll_returnsAllSaved() {
        Decision d2 = new Decision();
        d2.setApplicationId(11L);
        d2.setDecisionType("REJECTED");
        d2.setDecisionDate(LocalDate.now());
        decisionRepo.save(decision);
        decisionRepo.save(d2);
        List<Decision> all = decisionRepo.findAll();
        assertThat(all).hasSize(2);
    }

    // Test 5
    @Test
    void deleteById_removesEntity() {
        Decision saved = decisionRepo.save(decision);
        decisionRepo.deleteById(saved.getDecisionId());
        assertThat(decisionRepo.findById(saved.getDecisionId())).isEmpty();
    }

    // Test 6
    @Test
    void existsById_returnsTrue_afterSave() {
        Decision saved = decisionRepo.save(decision);
        assertThat(decisionRepo.existsById(saved.getDecisionId())).isTrue();
    }

    // Test 7
    @Test
    void existsById_returnsFalse_forNonExistentId() {
        assertThat(decisionRepo.existsById(9999L)).isFalse();
    }

    // Test 8
    @Test
    void updateEntity_persistsChanges() {
        Decision saved = decisionRepo.save(decision);
        saved.setDecisionType("REJECTED");
        saved.setNotes("Updated note");
        decisionRepo.save(saved);
        entityManager.flush();
        entityManager.clear();
        Decision updated = decisionRepo.findById(saved.getDecisionId()).orElseThrow();
        assertThat(updated.getDecisionType()).isEqualTo("REJECTED");
        assertThat(updated.getNotes()).isEqualTo("Updated note");
    }
}
