package com.example.demo.service;

import com.example.demo.dto.PaymentDto;
import java.util.List;

public interface PaymentService {

    // ✅ CREATE
    PaymentDto recordPayment(PaymentDto paymentDto);

    // ✅ READ BY LOAN ID
    List<PaymentDto> getPaymentsByLoanId(Long loanID);

    // ✅ READ BY ID
    PaymentDto getPaymentById(Long paymentId);

    // ✅ READ ALL
    List<PaymentDto> getAllPayments();

    // ✅ UPDATE  ✅ ADD THIS
    PaymentDto updatePayment(Long paymentId, PaymentDto paymentDto);

    // ✅ DELETE  ✅ ADD THIS
    void deletePayment(Long paymentId);
}