package com.example.demo.serviceImpl;

import com.example.demo.dto.PaymentDto;
import com.example.demo.entity.Payment;
import com.example.demo.repository.PaymentRepository;
import com.example.demo.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PaymentServiceImpl implements PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Override
    public PaymentDto recordPayment(PaymentDto paymentDto) {
        Payment payment = new Payment(
                paymentDto.getLoanID(),
                paymentDto.getAmount(),
                paymentDto.getPaidBy(),
                paymentDto.getPaidAt(),
                paymentDto.getMethod(),
                paymentDto.getReference(),
                paymentDto.getAppliedToJSON(),
                paymentDto.getStatus()
        );
        Payment savedPayment = paymentRepository.save(payment);
        return convertToDto(savedPayment);
    }

    @Override
    public List<PaymentDto> getPaymentsByLoanId(Long loanID) {
        return paymentRepository.findByLoanID(loanID).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public PaymentDto getPaymentById(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId).orElse(null);
        return payment != null ? convertToDto(payment) : null;
    }

    @Override
    public List<PaymentDto> getAllPayments() {
        return paymentRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    private PaymentDto convertToDto(Payment payment) {
        return new PaymentDto(
                payment.getPaymentID(),
                payment.getLoanID(),
                payment.getAmount(),
                payment.getPaidBy(),
                payment.getPaidAt(),
                payment.getMethod(),
                payment.getReference(),
                payment.getAppliedToJSON(),
                payment.getStatus()
        );
    }
}