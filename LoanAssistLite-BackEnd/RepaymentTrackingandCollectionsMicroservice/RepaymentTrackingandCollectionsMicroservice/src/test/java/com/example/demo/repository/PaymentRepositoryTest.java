package com.example.demo.repository;

import com.example.demo.entity.Payment;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.TestPropertySource;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect"
})
class PaymentRepositoryTest {

    @Autowired
    private PaymentRepository repository;

    @Test
    void testSaveAndFindById() {
        Payment payment = new Payment();
        payment.setLoanID(1L);
        payment.setAmount(BigDecimal.valueOf(1000.00));
        payment.setPaidAt(java.time.LocalDateTime.now());
        payment.setStatus("Completed");

        Payment saved = repository.save(payment);
        assertThat(saved.getPaymentID()).isNotNull();

        Payment found = repository.findById(saved.getPaymentID()).orElse(null);
        assertThat(found).isNotNull();
        assertThat(found.getLoanID()).isEqualTo(1L);
    }

    @Test
    void testFindByLoanID() {
        Payment payment1 = new Payment();
        payment1.setLoanID(1L);
        payment1.setAmount(BigDecimal.valueOf(500.00));
        payment1.setPaidAt(java.time.LocalDateTime.now());
        payment1.setStatus("Completed");
        repository.save(payment1);

        Payment payment2 = new Payment();
        payment2.setLoanID(1L);
        payment2.setAmount(BigDecimal.valueOf(500.00));
        payment2.setPaidAt(java.time.LocalDateTime.now().minusDays(1));
        payment2.setStatus("Pending");
        repository.save(payment2);

        List<Payment> payments = repository.findByLoanID(1L);
        assertThat(payments).hasSize(2);
    }

    @Test
    void testFindByStatus() {
        Payment payment = new Payment();
        payment.setLoanID(1L);
        payment.setAmount(BigDecimal.valueOf(1000.00));
        payment.setPaidAt(java.time.LocalDateTime.now());
        payment.setStatus("Completed");
        repository.save(payment);

        List<Payment> payments = repository.findByStatus("Completed");
        assertThat(payments).hasSize(1);
        assertThat(payments.get(0).getStatus()).isEqualTo("Completed");
    }
}