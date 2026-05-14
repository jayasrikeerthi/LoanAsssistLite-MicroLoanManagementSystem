package com.example.demo.Repository;

import com.example.demo.entity.Payment;
import com.example.demo.enumm.PaymentStatus;
import com.example.demo.repository.PaymentRepository;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.TestPropertySource;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
class PaymentRepositoryTest {

    @Autowired
    private PaymentRepository repository;

    @Test
    void testFindByStatus() {

        Payment payment1 = new Payment();
        payment1.setLoanID(1L);
        payment1.setStatus(PaymentStatus.SUCCESS);
        payment1.setAmount(BigDecimal.valueOf(1000));
        payment1.setPaidAt(LocalDateTime.now());

        Payment payment2 = new Payment();
        payment2.setLoanID(1L);
        payment2.setStatus(PaymentStatus.PENDING);
        payment2.setAmount(BigDecimal.valueOf(500));
        payment2.setPaidAt(LocalDateTime.now());

        repository.save(payment1);
        repository.save(payment2);

        List<Payment> payments = repository.findByLoanID(1L);
        assertThat(payments).hasSize(2);
    }
}