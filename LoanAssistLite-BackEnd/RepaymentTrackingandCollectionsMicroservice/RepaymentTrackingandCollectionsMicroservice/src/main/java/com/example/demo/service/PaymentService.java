package com.example.demo.service;

import com.example.demo.dto.PaymentDto;
import java.util.List;

public interface PaymentService {

    PaymentDto recordPayment(PaymentDto paymentDto);

    List<PaymentDto> getPaymentsByLoanId(Long loanID);

    PaymentDto getPaymentById(Long paymentId);

    List<PaymentDto> getAllPayments();
}