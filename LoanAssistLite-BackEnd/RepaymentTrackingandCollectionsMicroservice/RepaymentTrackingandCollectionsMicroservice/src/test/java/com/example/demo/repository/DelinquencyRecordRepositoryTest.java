package com.example.demo.repository;

import com.example.demo.entity.DelinquencyRecord;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.TestPropertySource;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect"
})
class DelinquencyRecordRepositoryTest {

    @Autowired
    private DelinquencyRecordRepository repository;

    @Test
    void testSaveAndFindById() {
        DelinquencyRecord record = new DelinquencyRecord();
        record.setLoanID(1L);
        record.setDaysPastDue(30);
        record.setStatus("Active");
        record.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));

        DelinquencyRecord saved = repository.save(record);
        assertThat(saved.getDelinquencyID()).isNotNull();

        DelinquencyRecord found = repository.findById(saved.getDelinquencyID()).orElse(null);
        assertThat(found).isNotNull();
        assertThat(found.getLoanID()).isEqualTo(1L);
    }

    @Test
    void testFindByLoanID() {
        DelinquencyRecord record1 = new DelinquencyRecord();
        record1.setLoanID(1L);
        record1.setDaysPastDue(30);
        record1.setStatus("Active");
        record1.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));
        repository.save(record1);

        DelinquencyRecord record2 = new DelinquencyRecord();
        record2.setLoanID(1L);
        record2.setDaysPastDue(60);
        record2.setStatus("Resolved");
        record2.setCreatedAt(java.time.LocalDateTime.now().minusDays(60));
        repository.save(record2);

        List<DelinquencyRecord> records = repository.findByLoanID(1L);
        assertThat(records).hasSize(2);
    }

    @Test
    void testFindByStatus() {
        DelinquencyRecord record = new DelinquencyRecord();
        record.setLoanID(1L);
        record.setDaysPastDue(30);
        record.setStatus("Active");
        record.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));
        repository.save(record);

        List<DelinquencyRecord> records = repository.findByStatus("Active");
        assertThat(records).hasSize(1);
        assertThat(records.get(0).getStatus()).isEqualTo("Active");
    }
}