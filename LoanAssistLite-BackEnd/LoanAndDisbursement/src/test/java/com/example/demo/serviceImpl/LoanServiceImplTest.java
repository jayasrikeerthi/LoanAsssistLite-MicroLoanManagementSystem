package com.example.demo.serviceImpl;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.web.client.RestTemplate;

import com.example.demo.DTO.ApplicationDTO;
import com.example.demo.DTO.LoanDTO;
import com.example.demo.DTO.LoanRequiredResponseDTO;
import com.example.demo.entities.Loan;
import com.example.demo.entities.enums.LoanStatus;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.DisbursementRepo;
import com.example.demo.repository.LoanRepo;
import com.example.demo.repository.ScheduleEntryRepo;

class LoanServiceImplTest {

    @InjectMocks
    private LoanServiceImpl loanService;

    @Mock
    private LoanRepo loanRepo;

    @Mock
    private ScheduleEntryRepo scheduleEntryRepo;

    @Mock
    private DisbursementRepo disbursementRepo;

    @Mock
    private RestTemplate restTemplate;

    @BeforeEach
    void setup() {
        MockitoAnnotations.openMocks(this);
    }

    /* ============================
       CREATE LOAN ✅
       ============================ */
    @Test
    void createLoan_ShouldSaveAndReturnLoanDTO() {

        LoanDTO dto = new LoanDTO();
        dto.setApplicationID(10L);
        dto.setProductID(20L);
        dto.setStatus(LoanStatus.PENDING);

        Loan savedLoan = new Loan();
        savedLoan.setLoanId(1L);

        when(loanRepo.save(any(Loan.class))).thenReturn(savedLoan);

        LoanDTO result = loanService.createLoan(dto);

        assertNotNull(result);
        assertEquals(1L, result.getLoanId());
    }

    /* ============================
       CREATE LOAN INVALID ❌
       ============================ */
    @Test
    void createLoan_ShouldThrowIfStatusNull() {

        LoanDTO dto = new LoanDTO();
        dto.setApplicationID(10L);
        dto.setProductID(20L);
        dto.setStatus(null);

        assertThrows(BadRequestException.class,
                () -> loanService.createLoan(dto));
    }

    /* ============================
       FETCH LOAN BY ID ✅
       ============================ */
    @Test
    void fetchLoanById_ShouldReturnAggregatedResponse() {

        Loan loan = new Loan();
        loan.setLoanId(1L);
        loan.setApplicationID(100L);

        ApplicationDTO application = new ApplicationDTO();
        application.setApplicationId(100L);

        LoanRequiredResponseDTO appResp = new LoanRequiredResponseDTO();
        appResp.setApplication(application);

        when(loanRepo.findById(1L)).thenReturn(Optional.of(loan));
        when(restTemplate.getForObject(
            "http://APPLICATION-SERVICE/loanAssistLite/applications/all",
                LoanRequiredResponseDTO[].class))
            .thenReturn(new LoanRequiredResponseDTO[]{ appResp });

        LoanRequiredResponseDTO result = loanService.fetchLoanById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getLoan().getLoanId());
        assertEquals(100L, result.getApplication().getApplicationId());
    }

    /* ============================
       FETCH LOAN NOT FOUND ❌
       ============================ */
    @Test
    void fetchLoanById_ShouldThrowIfNotFound() {

        when(loanRepo.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> loanService.fetchLoanById(99L));
    }

    /* ============================
       DELETE LOAN ✅
       ============================ */
    @Test
    void deleteLoan_ShouldDeleteSuccessfully() {

        when(loanRepo.existsById(1L)).thenReturn(true);
        when(scheduleEntryRepo.existsByLoan_LoanId(1L)).thenReturn(false);
        when(disbursementRepo.existsByLoan_LoanId(1L)).thenReturn(false);

        String result = loanService.deleteLoan(1L);

        assertEquals("Loan deleted successfully with ID: 1", result);
    }

    /* ============================
       DELETE LOAN NOT FOUND ❌
       ============================ */
    @Test
    void deleteLoan_ShouldThrowIfLoanNotFound() {

        when(loanRepo.existsById(50L)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class,
                () -> loanService.deleteLoan(50L));
    }
}
