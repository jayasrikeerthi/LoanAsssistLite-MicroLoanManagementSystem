package com.example.demo.serviceImpl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.LoanApiResponseDTO;
import com.example.demo.dto.LoanWrapperDTO;
import com.example.demo.dto.PaymentDto;
import com.example.demo.entity.Payment;
import com.example.demo.enumm.PaymentStatus;
import com.example.demo.repository.PaymentRepository;
import com.example.demo.service.PaymentService;
import com.example.demo.notification.NotificationPublisher;

@Service
public class PaymentServiceImpl implements PaymentService {

    private static final Logger LOGGER = LoggerFactory.getLogger(PaymentServiceImpl.class);

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private NotificationPublisher notificationPublisher;

    private static final String LOAN_BY_ID_URL =
            "http://LOAN-SERVICE/loanAssistLite/loans/{loanId}";

    // ================= CREATE =================
    @Override
    @AuditableAction(action = "CREATE", resource = "PAYMENT")
    public PaymentDto recordPayment(PaymentDto dto) {

        Payment payment = new Payment(
                dto.getLoanID(),
                dto.getAmount(),
                dto.getPaidBy(),
                dto.getPaidAt(),
                dto.getMethod(),
                dto.getReference(),
                dto.getAppliedToJSON(),
                dto.getStatus()
        );
        payment.setStatus(PaymentStatus.fromString(dto.getStatus().name()));

        Payment saved = paymentRepository.save(payment);
        notificationPublisher.publish(null, saved.getPaymentID(),
                "New payment recorded with ID: " + saved.getPaymentID() + " | Amount: " + saved.getAmount(),
                "PAYMENT",
                saved.getPaidAt());
        return convertToDtoSimple(saved);
    }

    // ================= READ BY LOAN ID =================
    @Override
    public List<PaymentDto> getPaymentsByLoanId(Long loanID) {
        return paymentRepository.findByLoanID(loanID)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    // ================= READ BY ID =================
    @Override
    public PaymentDto getPaymentById(Long paymentId) {
        return paymentRepository.findById(paymentId)
                .map(this::convertToDto)
                .orElse(null);
    }

    // ================= READ ALL =================
    @Override
    public List<PaymentDto> getAllPayments() {
        return paymentRepository.findAll()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    // ================= UPDATE =================
    @Override
    @AuditableAction(action = "UPDATE", resource = "PAYMENT")
    public PaymentDto updatePayment(Long paymentId, PaymentDto dto) {

        Payment existing = paymentRepository.findById(paymentId)
                .orElseThrow(() ->
                        new RuntimeException("Payment not found with ID: " + paymentId));

        existing.setAmount(dto.getAmount());
        existing.setPaidBy(dto.getPaidBy());
        existing.setPaidAt(dto.getPaidAt());
        existing.setMethod(dto.getMethod());
        existing.setReference(dto.getReference());
        existing.setAppliedToJSON(dto.getAppliedToJSON());
        existing.setStatus(PaymentStatus.fromString(dto.getStatus().name()));

        Payment updated = paymentRepository.save(existing);
        notificationPublisher.publish(null, updated.getPaymentID(),
                "Payment updated with ID: " + updated.getPaymentID() + " | Amount: " + updated.getAmount(),
                "PAYMENT",
                updated.getPaidAt());
        return convertToDto(updated);
    }

    // ================= DELETE =================
    @Override
    @AuditableAction(action = "DELETE", resource = "PAYMENT")
    public void deletePayment(Long paymentId) {

        if (!paymentRepository.existsById(paymentId)) {
            throw new RuntimeException("Payment not found with ID: " + paymentId);
        }
        Payment existing = paymentRepository.findById(paymentId).orElse(null);
        paymentRepository.deleteById(paymentId);
        notificationPublisher.publish(null, paymentId,
                "Payment deleted with ID: " + paymentId,
                "PAYMENT",
                existing != null ? existing.getPaidAt() : null);
    }

    // ================= DTO MAPPER =================
    private PaymentDto convertToDto(Payment payment) {

        PaymentDto dto = new PaymentDto();
        dto.setPaymentID(payment.getPaymentID());
        dto.setLoanID(payment.getLoanID());
        dto.setAmount(payment.getAmount());
        dto.setPaidBy(payment.getPaidBy());
        dto.setPaidAt(payment.getPaidAt());
        dto.setMethod(payment.getMethod());
        dto.setReference(payment.getReference());
        dto.setAppliedToJSON(payment.getAppliedToJSON());
        dto.setStatus(payment.getStatus());

        enrichLoanDetails(dto);
        return dto;
    }

    // ================= SIMPLE DTO MAPPER (no loan enrichment, used for CREATE) =================
    private PaymentDto convertToDtoSimple(Payment payment) {
        PaymentDto dto = new PaymentDto();
        dto.setPaymentID(payment.getPaymentID());
        dto.setLoanID(payment.getLoanID());
        dto.setAmount(payment.getAmount());
        dto.setPaidBy(payment.getPaidBy());
        dto.setPaidAt(payment.getPaidAt());
        dto.setMethod(payment.getMethod());
        dto.setReference(payment.getReference());
        dto.setAppliedToJSON(payment.getAppliedToJSON());
        dto.setStatus(payment.getStatus());
        return dto;
    }

    // ================= LOAN + APPLICATION + PRODUCT + APPLICANT =================
    private void enrichLoanDetails(PaymentDto dto) {

        if (dto.getLoanID() == null) return;

        try {
            LOGGER.info("[LOAN-ENRICH] Calling loan service for loanID={}", dto.getLoanID());
            LoanApiResponseDTO response =
                    restTemplate.getForObject(LOAN_BY_ID_URL, LoanApiResponseDTO.class, dto.getLoanID());

            if (response == null) {
                LOGGER.warn("[LOAN-ENRICH] Received NULL response from loan service for loanID={}", dto.getLoanID());
                return;
            }
            if (response.getData() == null) {
                LOGGER.warn("[LOAN-ENRICH] Response data is NULL for loanID={}. message={}", dto.getLoanID(), response.getMessage());
                return;
            }

            LoanWrapperDTO wrapper = response.getData();
            dto.setLoanDetails(wrapper.getLoan());
            dto.setApplicationDetails(wrapper.getApplication());
            dto.setProductDetails(wrapper.getProduct());
            dto.setApplicantDetails(wrapper.getApplicant());
            LOGGER.info("[LOAN-ENRICH] Successfully enriched loan details for loanID={}", dto.getLoanID());
        } catch (Exception e) {
            LOGGER.error("[LOAN-ENRICH] Failed to fetch loan details for loanID={} — Error: {}", dto.getLoanID(), e.getMessage());
        }
    }
}
