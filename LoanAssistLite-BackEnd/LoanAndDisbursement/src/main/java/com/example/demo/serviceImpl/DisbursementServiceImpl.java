//package com.example.demo.serviceImpl;
//
//import java.util.ArrayList;
//import java.util.List;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//
//import com.example.demo.DTO.DisbursementDTO;
//import com.example.demo.DTO.DisbursementResponseDTO;
//import com.example.demo.DTO.LoanDTO;
//import com.example.demo.entities.Disbursement;
//import com.example.demo.entities.Loan;
//import com.example.demo.exception.ResourceNotFoundException;
//import com.example.demo.repository.DisbursementRepo;
//import com.example.demo.repository.LoanRepo;
//import com.example.demo.service.DisbursementService;
//
//@Service
//public class DisbursementServiceImpl implements DisbursementService {
//
//    @Autowired
//    private DisbursementRepo disbursementRepo;
//
//    @Autowired
//    private LoanRepo loanRepo;
//
//    /* ============================
//       CREATE DISBURSEMENT
//       ============================ */
//    @Override
//    public DisbursementDTO createDisbursement(DisbursementDTO dto) {
//
//        Loan loan = loanRepo.findById(dto.getLoanId())
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Loan not found with ID: " + dto.getLoanId()));
//
//        Disbursement d = new Disbursement();
//        d.setLoan(loan);
//        d.setAmount(dto.getAmount());
//        d.setDisbursedBy(dto.getDisbursedBy());
//        d.setMethod(dto.getMethod());
//        d.setReference(dto.getReference());
//        d.setDisbursedAt(dto.getDisbursedAt());
//
//        Disbursement saved = disbursementRepo.save(d);
//        dto.setDisbursementId(saved.getDisbursementId());
//        return dto;
//    }
//
//    /* ============================
//       FETCH BY ID
//       ============================ */
//    @Override
//    public DisbursementResponseDTO getDisbursementById(Long id) {
//
//        Disbursement d = disbursementRepo.findById(id)
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Disbursement not found with ID: " + id));
//
//        return buildResponse(d);
//    }
//
//    /* ============================
//       FETCH ALL ✅
//       ============================ */
//    @Override
//    public List<DisbursementResponseDTO> getAllDisbursements() {
//
//        List<DisbursementResponseDTO> response = new ArrayList<>();
//
//        for (Disbursement d : disbursementRepo.findAll()) {
//            response.add(buildResponse(d));
//        }
//        return response;
//    }
//
//    /* ============================
//       FETCH BY LOAN ID
//       ============================ */
//    @Override
//    public List<DisbursementResponseDTO> getDisbursementsByLoanId(Long loanId) {
//
//        List<DisbursementResponseDTO> response = new ArrayList<>();
//
//        for (Disbursement d : disbursementRepo.findByLoan_LoanId(loanId)) {
//            response.add(buildResponse(d));
//        }
//        return response;
//    }
//
//    /* ============================
//       FETCH BY METHOD
//       ============================ */
//    @Override
//    public List<DisbursementResponseDTO> getDisbursementsByMethod(String method) {
//
//        List<DisbursementResponseDTO> response = new ArrayList<>();
//
//        for (Disbursement d : disbursementRepo.findAll()) {
//            if (d.getMethod() != null &&
//                d.getMethod().equalsIgnoreCase(method)) {
//
//                response.add(buildResponse(d));
//            }
//        }
//        return response;
//    }
//
//    /* ============================
//       UPDATE DISBURSEMENT
//       ============================ */
//    @Override
//    public DisbursementDTO updateDisbursement(Long id, DisbursementDTO dto) {
//
//        Disbursement d = disbursementRepo.findById(id)
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Disbursement not found with ID: " + id));
//
//        d.setAmount(dto.getAmount());
//        d.setMethod(dto.getMethod());
//        d.setReference(dto.getReference());
//
//        disbursementRepo.save(d);
//        dto.setDisbursementId(d.getDisbursementId());
//        return dto;
//    }
//
//    /* ============================
//       DELETE DISBURSEMENT
//       ============================ */
//    @Override
//    public void deleteDisbursement(Long id) {
//
//        if (!disbursementRepo.existsById(id)) {
//            throw new ResourceNotFoundException(
//                    "Disbursement not found with ID: " + id);
//        }
//        disbursementRepo.deleteById(id);
//    }
//
//    /* ============================
//       ENTITY → DTO → RESPONSE
//       ============================ */
//    private DisbursementResponseDTO buildResponse(Disbursement d) {
//
//        DisbursementDTO dto = new DisbursementDTO();
//        dto.setDisbursementId(d.getDisbursementId());
//        dto.setLoanId(d.getLoan().getLoanId());
//        dto.setAmount(d.getAmount());
//        dto.setDisbursedBy(d.getDisbursedBy());
//        dto.setMethod(d.getMethod());
//        dto.setReference(d.getReference());
//        dto.setDisbursedAt(d.getDisbursedAt());
//
//        DisbursementResponseDTO response = new DisbursementResponseDTO();
//        response.setDisbursement(dto);
//        return response;
//    }
//    private LoanDTO convertLoanToDTO(Loan loan) {
//
//        LoanDTO dto = new LoanDTO();
//        dto.setLoanId(loan.getLoanId());
//        dto.setApplicationID(loan.getApplicationID());
//        dto.setProductID(loan.getProductID());
//        dto.setPrincipal(loan.getPrincipal());
//        dto.setTermMonths(loan.getTermMonths());
//        dto.setInterestRateAnnual(loan.getInterestRateAnnual());
//        dto.setStartDate(loan.getStartDate());
//        dto.setMaturityDate(loan.getMaturityDate());
//        dto.setStatus(loan.getStatus());
//
//        return dto;
//    }
//
//}
//package com.example.demo.serviceImpl;
//
//import java.util.ArrayList;
//import java.util.List;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//
//import com.example.demo.DTO.DisbursementDTO;
//import com.example.demo.DTO.DisbursementResponseDTO;
//import com.example.demo.DTO.LoanDTO;
//import com.example.demo.entities.Disbursement;
//import com.example.demo.entities.Loan;
//import com.example.demo.exception.ResourceNotFoundException;
//import com.example.demo.repository.DisbursementRepo;
//import com.example.demo.repository.LoanRepo;
//import com.example.demo.service.DisbursementService;
//
//@Service
//public class DisbursementServiceImpl implements DisbursementService {
//
//    @Autowired
//    private DisbursementRepo disbursementRepo;
//
//    @Autowired
//    private LoanRepo loanRepo;
//
//    /* ============================
//       CREATE DISBURSEMENT
//       ============================ */
//    @Override
//    public DisbursementDTO createDisbursement(DisbursementDTO dto) {
//
//        Loan loan = loanRepo.findById(dto.getLoanId())
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Loan not found with ID: " + dto.getLoanId()));
//
//        Disbursement d = new Disbursement();
//        d.setLoan(loan);
//        d.setAmount(dto.getAmount());
//        d.setDisbursedBy(dto.getDisbursedBy());
//        d.setMethod(dto.getMethod());
//        d.setReference(dto.getReference());
//        d.setDisbursedAt(dto.getDisbursedAt());
//
//        Disbursement saved = disbursementRepo.save(d);
//        dto.setDisbursementId(saved.getDisbursementId());
//        return dto;
//    }
//
//    /* ============================
//       FETCH BY ID
//       ============================ */
//    @Override
//    public DisbursementResponseDTO getDisbursementById(Long id) {
//
//        Disbursement d = disbursementRepo.findById(id)
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Disbursement not found with ID: " + id));
//
//        return buildResponse(d);
//    }
//
//    /* ============================
//       FETCH ALL ✅
//       ============================ */
//    @Override
//    public List<DisbursementResponseDTO> getAllDisbursements() {
//
//        List<DisbursementResponseDTO> response = new ArrayList<>();
//
//        for (Disbursement d : disbursementRepo.findAll()) {
//            response.add(buildResponse(d));
//        }
//        return response;
//    }
//
//    /* ============================
//       FETCH BY LOAN ID
//       ============================ */
//    @Override
//    public List<DisbursementResponseDTO> getDisbursementsByLoanId(Long loanId) {
//
//        List<DisbursementResponseDTO> response = new ArrayList<>();
//
//        for (Disbursement d : disbursementRepo.findByLoan_LoanId(loanId)) {
//            response.add(buildResponse(d));
//        }
//        return response;
//    }
//
//    /* ============================
//       FETCH BY METHOD
//       ============================ */
//    @Override
//    public List<DisbursementResponseDTO> getDisbursementsByMethod(String method) {
//
//        List<DisbursementResponseDTO> response = new ArrayList<>();
//
//        for (Disbursement d : disbursementRepo.findAll()) {
//            if (d.getMethod() != null &&
//                d.getMethod().equalsIgnoreCase(method)) {
//
//                response.add(buildResponse(d));
//            }
//        }
//        return response;
//    }
//
//    /* ============================
//       UPDATE DISBURSEMENT
//       ============================ */
//    @Override
//    public DisbursementDTO updateDisbursement(Long id, DisbursementDTO dto) {
//
//        Disbursement d = disbursementRepo.findById(id)
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Disbursement not found with ID: " + id));
//
//        d.setAmount(dto.getAmount());
//        d.setMethod(dto.getMethod());
//        d.setReference(dto.getReference());
//
//        disbursementRepo.save(d);
//        dto.setDisbursementId(d.getDisbursementId());
//        return dto;
//    }
//
//    /* ============================
//       DELETE DISBURSEMENT
//       ============================ */
//    @Override
//    public void deleteDisbursement(Long id) {
//
//        if (!disbursementRepo.existsById(id)) {
//            throw new ResourceNotFoundException(
//                    "Disbursement not found with ID: " + id);
//        }
//        disbursementRepo.deleteById(id);
//    }
//
//    /* ============================
//       ENTITY → DTO → RESPONSE ✅
//       ============================ */
//    private DisbursementResponseDTO buildResponse(Disbursement d) {
//
//        // ✅ Disbursement DTO
//        DisbursementDTO disbursementDTO = new DisbursementDTO();
//        disbursementDTO.setDisbursementId(d.getDisbursementId());
//        disbursementDTO.setLoanId(d.getLoan().getLoanId());
//        disbursementDTO.setAmount(d.getAmount());
//        disbursementDTO.setDisbursedBy(d.getDisbursedBy());
//        disbursementDTO.setMethod(d.getMethod());
//        disbursementDTO.setReference(d.getReference());
//        disbursementDTO.setDisbursedAt(d.getDisbursedAt());
//
//        // ✅ Loan DTO (IMPORTANT FIX)
//        LoanDTO loanDTO = convertLoanToDTO(d.getLoan());
//
//        // ✅ Response
//        DisbursementResponseDTO response = new DisbursementResponseDTO();
//        response.setDisbursement(disbursementDTO);
//        response.setLoan(loanDTO);   // ⭐ FIXED: loan was null earlier
//
//        return response;
//    }
//
//    /* ============================
//       LOAN ENTITY → LOAN DTO ✅
//       ============================ */
//    private LoanDTO convertLoanToDTO(Loan loan) {
//
//        LoanDTO dto = new LoanDTO();
//        dto.setLoanId(loan.getLoanId());
//        dto.setApplicationID(loan.getApplicationID());
//        dto.setProductID(loan.getProductID());
//        dto.setPrincipal(loan.getPrincipal());
//        dto.setTermMonths(loan.getTermMonths());
//        dto.setInterestRateAnnual(loan.getInterestRateAnnual());
//        dto.setStartDate(loan.getStartDate());
//        dto.setMaturityDate(loan.getMaturityDate());
//        dto.setStatus(loan.getStatus());
//
//        return dto;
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
import com.example.demo.entities.Disbursement;
import com.example.demo.entities.Loan;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.DisbursementRepo;
import com.example.demo.repository.LoanRepo;
import com.example.demo.service.DisbursementService;

@Service
public class DisbursementServiceImpl implements DisbursementService {

    @Autowired
    private DisbursementRepo disbursementRepo;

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
       CREATE DISBURSEMENT
       ============================ */
    @Override
    public DisbursementDTO createDisbursement(DisbursementDTO dto) {

        Loan loan = loanRepo.findById(dto.getLoanId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Loan not found with ID: " + dto.getLoanId()));

        Disbursement d = new Disbursement();
        d.setLoan(loan);
        d.setAmount(dto.getAmount());
        d.setDisbursedBy(dto.getDisbursedBy());
        d.setMethod(dto.getMethod());
        d.setReference(dto.getReference());
        d.setDisbursedAt(dto.getDisbursedAt());

        Disbursement saved = disbursementRepo.save(d);
        dto.setDisbursementId(saved.getDisbursementId());
        return dto;
    }

    /* ============================
       FETCH BY ID
       ============================ */
    @Override
    public DisbursementResponseDTO getDisbursementById(Long id) {

        Disbursement d = disbursementRepo.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Disbursement not found with ID: " + id));

        return buildResponse(d);
    }

    /* ============================
       FETCH ALL
       ============================ */
    @Override
    public List<DisbursementResponseDTO> getAllDisbursements() {

        List<DisbursementResponseDTO> response = new ArrayList<>();

        for (Disbursement d : disbursementRepo.findAll()) {
            response.add(buildResponse(d));
        }
        return response;
    }

    /* ============================
       FETCH BY LOAN ID
       ============================ */
    @Override
    public List<DisbursementResponseDTO> getDisbursementsByLoanId(Long loanId) {

        List<DisbursementResponseDTO> response = new ArrayList<>();

        for (Disbursement d : disbursementRepo.findByLoan_LoanId(loanId)) {
            response.add(buildResponse(d));
        }
        return response;
    }

    /* ============================
       FETCH BY METHOD
       ============================ */
    @Override
    public List<DisbursementResponseDTO> getDisbursementsByMethod(String method) {

        List<DisbursementResponseDTO> response = new ArrayList<>();

        for (Disbursement d : disbursementRepo.findAll()) {
            if (d.getMethod() != null &&
                d.getMethod().equalsIgnoreCase(method)) {

                response.add(buildResponse(d));
            }
        }
        return response;
    }

    /* ============================
       UPDATE DISBURSEMENT
       ============================ */
    @Override
    public DisbursementDTO updateDisbursement(Long id, DisbursementDTO dto) {

        Disbursement d = disbursementRepo.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Disbursement not found with ID: " + id));

        d.setAmount(dto.getAmount());
        d.setMethod(dto.getMethod());
        d.setReference(dto.getReference());

        disbursementRepo.save(d);
        dto.setDisbursementId(d.getDisbursementId());
        return dto;
    }

    /* ============================
       DELETE DISBURSEMENT
       ============================ */
    @Override
    public void deleteDisbursement(Long id) {

        if (!disbursementRepo.existsById(id)) {
            throw new ResourceNotFoundException(
                    "Disbursement not found with ID: " + id);
        }
        disbursementRepo.deleteById(id);
    }

    /* ============================
       ENTITY → DTO → RESPONSE ✅
       ============================ */
    private DisbursementResponseDTO buildResponse(Disbursement d) {

        // ✅ Disbursement DTO (EXISTING)
        DisbursementDTO disbursementDTO = new DisbursementDTO();
        disbursementDTO.setDisbursementId(d.getDisbursementId());
        disbursementDTO.setLoanId(d.getLoan().getLoanId());
        disbursementDTO.setAmount(d.getAmount());
        disbursementDTO.setDisbursedBy(d.getDisbursedBy());
        disbursementDTO.setMethod(d.getMethod());
        disbursementDTO.setReference(d.getReference());
        disbursementDTO.setDisbursedAt(d.getDisbursedAt());

        // ✅ Loan DTO (EXISTING)
        Loan loan = d.getLoan();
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
        DisbursementResponseDTO response = new DisbursementResponseDTO();
        response.setDisbursement(disbursementDTO);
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