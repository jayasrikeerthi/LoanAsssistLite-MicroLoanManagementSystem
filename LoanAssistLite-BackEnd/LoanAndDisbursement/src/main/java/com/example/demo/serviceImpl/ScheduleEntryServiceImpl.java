//package com.example.demo.serviceImpl;
//
//import java.util.ArrayList;
//import java.util.List;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//
//import com.example.demo.DTO.ScheduleEntryDTO;
//import com.example.demo.DTO.ScheduleEntryResponseDTO;
//import com.example.demo.entities.Loan;
//import com.example.demo.entities.ScheduleEntry;
//import com.example.demo.exception.ResourceNotFoundException;
//import com.example.demo.repository.LoanRepo;
//import com.example.demo.repository.ScheduleEntryRepo;
//import com.example.demo.service.ScheduleEntryService;
//
//@Service
//public class ScheduleEntryServiceImpl implements ScheduleEntryService {
//
//    @Autowired
//    private ScheduleEntryRepo scheduleEntryRepo;
//
//    @Autowired
//    private LoanRepo loanRepo;
//
//    /* ============================
//       CREATE SCHEDULE
//       ============================ */
//    @Override
//    public ScheduleEntryDTO createSchedule(ScheduleEntryDTO dto) {
//
//        Loan loan = loanRepo.findById(dto.getLoanId())
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Loan not found with ID: " + dto.getLoanId()));
//
//        ScheduleEntry s = new ScheduleEntry();
//        s.setLoan(loan);
//        s.setDueDate(dto.getDueDate());
//        s.setPrincipalDue(dto.getPrincipalDue());
//        s.setInterestDue(dto.getInterestDue());
//        s.setFeesDue(dto.getFeesDue());
//        s.setTotalDue(dto.getTotalDue());
//        s.setPaidAmount(dto.getPaidAmount());
//        s.setStatus(dto.getStatus());
//
//        ScheduleEntry saved = scheduleEntryRepo.save(s);
//        dto.setScheduleId(saved.getScheduleId());
//        return dto;
//    }
//
//    /* ============================
//       FETCH BY ID
//       ============================ */
//    @Override
//    public ScheduleEntryResponseDTO getScheduleById(Long id) {
//
//        ScheduleEntry s = scheduleEntryRepo.findById(id)
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Schedule not found with ID: " + id));
//
//        return buildResponse(s);
//    }
//
//    /* ============================
//       FETCH ALL ✅ (THIS FIXES ERROR)
//       ============================ */
//    @Override
//    public List<ScheduleEntryResponseDTO> getAllSchedules() {
//
//        List<ScheduleEntryResponseDTO> response = new ArrayList<>();
//
//        for (ScheduleEntry s : scheduleEntryRepo.findAll()) {
//            response.add(buildResponse(s));
//        }
//        return response;
//    }
//
//    /* ============================
//       FETCH BY LOAN ID
//       ============================ */
//    @Override
//    public List<ScheduleEntryResponseDTO> getSchedulesByLoanId(Long loanId) {
//
//        List<ScheduleEntryResponseDTO> response = new ArrayList<>();
//
//        for (ScheduleEntry s : scheduleEntryRepo.findByLoan_LoanId(loanId)) {
//            response.add(buildResponse(s));
//        }
//        return response;
//    }
//
//    /* ============================
//       UPDATE SCHEDULE
//       ============================ */
//    @Override
//    public ScheduleEntryDTO updateSchedule(Long id, ScheduleEntryDTO dto) {
//
//        ScheduleEntry s = scheduleEntryRepo.findById(id)
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Schedule not found with ID: " + id));
//
//        s.setPaidAmount(dto.getPaidAmount());
//        s.setStatus(dto.getStatus());
//
//        ScheduleEntry saved = scheduleEntryRepo.save(s);
//        dto.setScheduleId(saved.getScheduleId());
//        return dto;
//    }
//
//    /* ============================
//       DELETE SCHEDULE
//       ============================ */
//    @Override
//    public void deleteSchedule(Long id) {
//
//        if (!scheduleEntryRepo.existsById(id)) {
//            throw new ResourceNotFoundException(
//                    "Schedule not found with ID: " + id);
//        }
//        scheduleEntryRepo.deleteById(id);
//    }
//
//    /* ============================
//       ENTITY → DTO → RESPONSE
//       ============================ */
//    private ScheduleEntryResponseDTO buildResponse(ScheduleEntry s) {
//
//        ScheduleEntryDTO dto = new ScheduleEntryDTO();
//        dto.setScheduleId(s.getScheduleId());
//        dto.setLoanId(s.getLoan().getLoanId());
//        dto.setDueDate(s.getDueDate());
//        dto.setPrincipalDue(s.getPrincipalDue());
//        dto.setInterestDue(s.getInterestDue());
//        dto.setFeesDue(s.getFeesDue());
//        dto.setTotalDue(s.getTotalDue());
//        dto.setPaidAmount(s.getPaidAmount());
//        dto.setStatus(s.getStatus());
//
//        ScheduleEntryResponseDTO response = new ScheduleEntryResponseDTO();
//        response.setSchedule(dto);
//        return response;
//    }
//}
package com.example.demo.serviceImpl;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import com.example.demo.DTO.*;
import com.example.demo.entities.Loan;
import com.example.demo.entities.ScheduleEntry;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.LoanRepo;
import com.example.demo.repository.ScheduleEntryRepo;
import com.example.demo.service.ScheduleEntryService;

@Service
public class ScheduleEntryServiceImpl implements ScheduleEntryService {

    @Autowired
    private ScheduleEntryRepo scheduleEntryRepo;

    @Autowired
    private LoanRepo loanRepo;

    // ✅ ADD ONLY
    @Autowired
    private RestTemplate restTemplate;

    // ✅ ADD ONLY – Application composite endpoint
    private static final String[] APPLICATION_SERVICE_URLS = {
            "http://APPLICATION-SERVICE/loanAssistLite/applications/all",
            "http://APPLICATION-SERVICE/loanAssistLite/applications/allApplications",
            "http://APPLICATION-SERVICE/applications/all",
            "http://APPLICATION-SERVICE/applications/allApplications"
    };

    private LoanRequiredResponseDTO[] fetchApplicationResponsesSafe() {

        for (String url : APPLICATION_SERVICE_URLS) {
            try {
                LoanRequiredResponseDTO[] appResponses =
                        restTemplate.getForObject(url, LoanRequiredResponseDTO[].class);

                if (appResponses != null) {
                    return appResponses;
                }
            } catch (RestClientException ex) {
                // try next URL
            }
        }

        return new LoanRequiredResponseDTO[0];
    }

    /* ============================
       CREATE SCHEDULE
       ============================ */
    @Override
    public ScheduleEntryDTO createSchedule(ScheduleEntryDTO dto) {

        Loan loan = loanRepo.findById(dto.getLoanId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Loan not found with ID: " + dto.getLoanId()));

        ScheduleEntry s = new ScheduleEntry();
        s.setLoan(loan);
        s.setDueDate(dto.getDueDate());
        s.setPrincipalDue(dto.getPrincipalDue());
        s.setInterestDue(dto.getInterestDue());
        s.setFeesDue(dto.getFeesDue());
        s.setTotalDue(dto.getTotalDue());
        s.setPaidAmount(dto.getPaidAmount());
        s.setStatus(dto.getStatus());

        ScheduleEntry saved = scheduleEntryRepo.save(s);
        dto.setScheduleId(saved.getScheduleId());
        return dto;
    }

    /* ============================
       FETCH BY ID
       ============================ */
    @Override
    public ScheduleEntryResponseDTO getScheduleById(Long id) {

        ScheduleEntry s = scheduleEntryRepo.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Schedule not found with ID: " + id));

        return buildResponse(s);
    }

    /* ============================
       FETCH ALL
       ============================ */
    @Override
    public List<ScheduleEntryResponseDTO> getAllSchedules() {

        List<ScheduleEntryResponseDTO> response = new ArrayList<>();

        for (ScheduleEntry s : scheduleEntryRepo.findAll()) {
            response.add(buildResponse(s));
        }
        return response;
    }

    /* ============================
       FETCH BY LOAN ID
       ============================ */
    @Override
    public List<ScheduleEntryResponseDTO> getSchedulesByLoanId(Long loanId) {

        List<ScheduleEntryResponseDTO> response = new ArrayList<>();

        for (ScheduleEntry s : scheduleEntryRepo.findByLoan_LoanId(loanId)) {
            response.add(buildResponse(s));
        }
        return response;
    }

    /* ============================
       UPDATE SCHEDULE
       ============================ */
    @Override
    public ScheduleEntryDTO updateSchedule(Long id, ScheduleEntryDTO dto) {

        ScheduleEntry s = scheduleEntryRepo.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Schedule not found with ID: " + id));

        s.setPaidAmount(dto.getPaidAmount());
        s.setStatus(dto.getStatus());

        ScheduleEntry saved = scheduleEntryRepo.save(s);
        dto.setScheduleId(saved.getScheduleId());
        return dto;
    }

    /* ============================
       DELETE SCHEDULE
       ============================ */
    @Override
    public void deleteSchedule(Long id) {

        if (!scheduleEntryRepo.existsById(id)) {
            throw new ResourceNotFoundException(
                    "Schedule not found with ID: " + id);
        }
        scheduleEntryRepo.deleteById(id);
    }

    /* ============================
       ENTITY → DTO → RESPONSE ✅
       ============================ */
    private ScheduleEntryResponseDTO buildResponse(ScheduleEntry s) {

        // ✅ Schedule DTO (EXISTING)
        ScheduleEntryDTO dto = new ScheduleEntryDTO();
        dto.setScheduleId(s.getScheduleId());
        dto.setLoanId(s.getLoan().getLoanId());
        dto.setDueDate(s.getDueDate());
        dto.setPrincipalDue(s.getPrincipalDue());
        dto.setInterestDue(s.getInterestDue());
        dto.setFeesDue(s.getFeesDue());
        dto.setTotalDue(s.getTotalDue());
        dto.setPaidAmount(s.getPaidAmount());
        dto.setStatus(s.getStatus());

        // ✅ Loan DTO (ADD)
        Loan loan = s.getLoan();
        LoanDTO loanDTO = convertLoanToDTO(loan);

        // ✅ ADD ONLY — CALL APPLICATION SERVICE
        LoanRequiredResponseDTO[] appResponses = fetchApplicationResponsesSafe();

        // ✅ ADD ONLY — MATCH APPLICATION
        ApplicationRequriedResponseDTO applicationDetails = null;

        if (appResponses != null) {
            for (LoanRequiredResponseDTO r : appResponses) {

                if (r.getApplication() != null &&
                    r.getApplication().getApplicationId()
                        .equals(loan.getApplicationID())) {

                    applicationDetails = new ApplicationRequriedResponseDTO();
                    applicationDetails.setApplication(r.getApplication());
                    applicationDetails.setApplicant(r.getApplicant());
                    applicationDetails.setProduct(r.getProduct());
                    break;
                }
            }
        }

        // ✅ FINAL RESPONSE
        ScheduleEntryResponseDTO response = new ScheduleEntryResponseDTO();
        response.setSchedule(dto);
        response.setLoan(loanDTO);
        response.setApplicationDetails(applicationDetails);

        return response;
    }

    /* ============================
       LOAN ENTITY → LOAN DTO
       ============================ */
    private LoanDTO convertLoanToDTO(Loan loan) {

        LoanDTO dto = new LoanDTO();
        dto.setLoanId(loan.getLoanId());
        dto.setApplicationID(loan.getApplicationID());
        dto.setProductID(loan.getProductID());
        dto.setPrincipal(loan.getPrincipal());
        dto.setTermMonths(loan.getTermMonths());
        dto.setInterestRateAnnual(loan.getInterestRateAnnual());
        dto.setStartDate(loan.getStartDate());
        dto.setMaturityDate(loan.getMaturityDate());
        dto.setStatus(loan.getStatus());

        return dto;
    }
}
