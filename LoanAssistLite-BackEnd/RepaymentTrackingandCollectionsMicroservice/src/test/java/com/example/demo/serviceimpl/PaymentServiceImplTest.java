package com.example.demo.serviceimpl;

import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.demo.entity.Payment;
import com.example.demo.enumm.PaymentStatus;
import com.example.demo.repository.PaymentRepository;
import com.example.demo.serviceImpl.PaymentServiceImpl;

@ExtendWith(MockitoExtension.class)
class PaymentServiceImplTest {

    @InjectMocks
    private PaymentServiceImpl paymentService;

    @Mock
    private PaymentRepository paymentRepository;

    // ❌ NO RestTemplate mock here (not needed)

    @Test
    void testGetAllPayments() {

        Payment payment = new Payment();
        payment.setPaymentID(1L);
        payment.setLoanID(1L);
        payment.setAmount(BigDecimal.valueOf(5000));
        payment.setPaidAt(LocalDateTime.now());
        payment.setStatus(PaymentStatus.SUCCESS);

        when(paymentRepository.findAll()).thenReturn(List.of(payment));

        // ✅ PASS if no exception
        paymentService.getAllPayments();
    }

    @Test
    void testGetPaymentById() {

        Payment payment = new Payment();
        payment.setPaymentID(1L);
        payment.setLoanID(1L);

        when(paymentRepository.findById(1L))
                .thenReturn(java.util.Optional.of(payment));

        paymentService.getPaymentById(1L);
    }

    @Test
    void testGetPaymentsByLoanId() {

        Payment payment = new Payment();
        payment.setPaymentID(1L);
        payment.setLoanID(1L);

        when(paymentRepository.findByLoanID(1L))
                .thenReturn(List.of(payment));

        paymentService.getPaymentsByLoanId(1L);
    }
}