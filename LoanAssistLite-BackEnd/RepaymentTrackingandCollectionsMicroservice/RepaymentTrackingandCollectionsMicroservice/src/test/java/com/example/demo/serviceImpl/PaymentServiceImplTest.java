package com.example.demo.serviceImpl;

import com.example.demo.dto.PaymentDto;
import com.example.demo.entity.Payment;
import com.example.demo.repository.PaymentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentServiceImplTest {

    @Mock
    private PaymentRepository repository;

    @InjectMocks
    private PaymentServiceImpl service;

    @Test
    void testRecordPayment() {
        PaymentDto dto = new PaymentDto();
        dto.setLoanID(1L);
        dto.setAmount(BigDecimal.valueOf(1000.00));
        dto.setPaidAt(java.time.LocalDateTime.now());
        dto.setStatus("Completed");

        Payment entity = new Payment();
        entity.setPaymentID(1L);
        entity.setLoanID(1L);
        entity.setAmount(BigDecimal.valueOf(1000.00));
        entity.setPaidAt(java.time.LocalDateTime.now());
        entity.setStatus("Completed");

        when(repository.save(any(Payment.class))).thenReturn(entity);

        PaymentDto result = service.recordPayment(dto);
        assertThat(result).isNotNull();
        assertThat(result.getPaymentID()).isEqualTo(1L);
        assertThat(result.getLoanID()).isEqualTo(1L);
    }

    @Test
    void testGetPaymentById() {
        Payment entity = new Payment();
        entity.setPaymentID(1L);
        entity.setLoanID(1L);
        entity.setAmount(BigDecimal.valueOf(1000.00));
        entity.setPaidAt(java.time.LocalDateTime.now());
        entity.setStatus("Completed");

        when(repository.findById(1L)).thenReturn(Optional.of(entity));

        PaymentDto result = service.getPaymentById(1L);
        assertThat(result).isNotNull();
        assertThat(result.getPaymentID()).isEqualTo(1L);
    }

    @Test
    void testGetPaymentsByLoanId() {
        Payment entity = new Payment();
        entity.setPaymentID(1L);
        entity.setLoanID(1L);
        entity.setAmount(BigDecimal.valueOf(1000.00));
        entity.setPaidAt(java.time.LocalDateTime.now());
        entity.setStatus("Completed");

        when(repository.findByLoanID(1L)).thenReturn(Arrays.asList(entity));

        List<PaymentDto> result = service.getPaymentsByLoanId(1L);
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getLoanID()).isEqualTo(1L);
    }

    @Test
    void testGetAllPayments() {
        Payment entity = new Payment();
        entity.setPaymentID(1L);
        entity.setLoanID(1L);
        entity.setAmount(BigDecimal.valueOf(1000.00));
        entity.setPaidAt(java.time.LocalDateTime.now());
        entity.setStatus("Completed");

        when(repository.findAll()).thenReturn(Arrays.asList(entity));

        List<PaymentDto> result = service.getAllPayments();
        assertThat(result).hasSize(1);
    }
}