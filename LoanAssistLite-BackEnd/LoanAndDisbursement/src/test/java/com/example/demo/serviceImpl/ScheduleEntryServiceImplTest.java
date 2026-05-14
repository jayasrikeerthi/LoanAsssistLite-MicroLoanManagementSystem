package com.example.demo.serviceImpl;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import com.example.demo.DTO.ScheduleEntryDTO;
import com.example.demo.entities.Loan;
import com.example.demo.entities.ScheduleEntry;
import com.example.demo.repository.LoanRepo;
import com.example.demo.repository.ScheduleEntryRepo;

class ScheduleEntryServiceImplTest {

    @InjectMocks
    private ScheduleEntryServiceImpl scheduleService;

    @Mock
    private ScheduleEntryRepo scheduleEntryRepo;

    @Mock
    private LoanRepo loanRepo;

    public ScheduleEntryServiceImplTest() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void createSchedule_ShouldCreateSuccessfully() {

        Loan loan = new Loan();
        loan.setLoanId(1L);

        ScheduleEntry entry = new ScheduleEntry();
        entry.setScheduleId(1L);
        entry.setLoan(loan);

        ScheduleEntryDTO dto = new ScheduleEntryDTO();
        dto.setLoanId(1L);

        when(loanRepo.findById(1L)).thenReturn(Optional.of(loan));
        when(scheduleEntryRepo.save(org.mockito.ArgumentMatchers.any()))
                .thenReturn(entry);

        ScheduleEntryDTO result =
                scheduleService.createSchedule(dto);

        assertNotNull(result.getScheduleId());
    }
}
