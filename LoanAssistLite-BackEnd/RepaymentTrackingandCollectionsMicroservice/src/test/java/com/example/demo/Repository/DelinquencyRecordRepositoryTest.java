package com.example.demo.Repository;

import com.example.demo.entity.DelinquencyRecord;
import com.example.demo.enumm.DelinquencyStatus;
import com.example.demo.repository.DelinquencyRecordRepository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.TestPropertySource;

import java.time.LocalDateTime;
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
        record.setStatus(DelinquencyStatus.ACTIVE);

        DelinquencyRecord saved = repository.save(record);
        assertThat(saved.getDelinquencyID()).isNotNull();
    }

    @Test
    void testFindByLoanID() {

        DelinquencyRecord r1 = new DelinquencyRecord();
        r1.setLoanID(1L);
        r1.setStatus(DelinquencyStatus.ACTIVE);
        repository.save(r1);

        DelinquencyRecord r2 = new DelinquencyRecord();
        r2.setLoanID(1L);
        r2.setStatus(DelinquencyStatus.RESOLVED);
        repository.save(r2);

        List<DelinquencyRecord> records =
                repository.findByLoanID(1L);

        assertThat(records).hasSize(2);
    }

    @Test
    void testFindByStatus() {

        DelinquencyRecord record = new DelinquencyRecord();
        record.setLoanID(1L);
        record.setStatus(DelinquencyStatus.ACTIVE);
        repository.save(record);

        List<DelinquencyRecord> records =
            repository.findByLoanID(1L);

        assertThat(records).hasSize(1);
        assertThat(records.get(0).getStatus())
                .isEqualTo(DelinquencyStatus.ACTIVE);
    }
}