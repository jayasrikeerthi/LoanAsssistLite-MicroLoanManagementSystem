package com.example.demo.Repository;

import com.example.demo.entity.CollectionAction;
import com.example.demo.repository.CollectionActionRepository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.TestPropertySource;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect"
})
class CollectionActionRepositoryTest {

    @Autowired
    private CollectionActionRepository repository;

    @Test
    void testSaveAndFindById() {
        CollectionAction action = new CollectionAction();
        action.setLoanID(1L);
        action.setActionType("Recovery");
        action.setPerformedAt(java.time.LocalDateTime.now());
        action.setOutcome("Pending");

        CollectionAction saved = repository.save(action);
        assertThat(saved.getActionID()).isNotNull();

        CollectionAction found = repository.findById(saved.getActionID()).orElse(null);
        assertThat(found).isNotNull();
        assertThat(found.getLoanID()).isEqualTo(1L);
    }

    @Test
    void testFindByLoanID() {
        CollectionAction action1 = new CollectionAction();
        action1.setLoanID(1L);
        action1.setActionType("Recovery");
        action1.setPerformedAt(java.time.LocalDateTime.now());
        action1.setOutcome("Pending");
        repository.save(action1);

        CollectionAction action2 = new CollectionAction();
        action2.setLoanID(1L);
        action2.setActionType("Legal");
        action2.setPerformedAt(java.time.LocalDateTime.now());
        action2.setOutcome("Completed");
        repository.save(action2);

        List<CollectionAction> actions = repository.findByLoanID(1L);
        assertThat(actions).hasSize(2);
    }

    @Test
    void testFindByActionType() {
        CollectionAction action = new CollectionAction();
        action.setLoanID(1L);
        action.setActionType("Recovery");
        action.setPerformedAt(java.time.LocalDateTime.now());
        action.setOutcome("Pending");
        repository.save(action);

        Optional<CollectionAction> found = repository.findByActionType("Recovery");
        assertThat(found).isPresent();
        assertThat(found.get().getActionType()).isEqualTo("Recovery");
    }
}