package com.example.demo.DTO;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;

@JsonPropertyOrder({
    "schedule",
    "loan",
    "applicationDetails"
})

public class ScheduleEntryResponseDTO {

    private ScheduleEntryDTO schedule;
    private LoanDTO loan;

    // ✅ ADD THIS
    private ApplicationRequriedResponseDTO applicationDetails;

    public ScheduleEntryDTO getSchedule() {
        return schedule;
    }

    public void setSchedule(ScheduleEntryDTO schedule) {
        this.schedule = schedule;
    }

    public LoanDTO getLoan() {
        return loan;
    }

    public void setLoan(LoanDTO loan) {
        this.loan = loan;
    }

    public ApplicationRequriedResponseDTO getApplicationDetails() {
        return applicationDetails;
    }

    public void setApplicationDetails(ApplicationRequriedResponseDTO applicationDetails) {
        this.applicationDetails = applicationDetails;
    }
}
