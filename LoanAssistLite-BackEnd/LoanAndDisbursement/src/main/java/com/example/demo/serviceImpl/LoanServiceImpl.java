//package com.example.demo.serviceImpl;
//
//import java.util.ArrayList;
//import java.util.List;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.stereotype.Service;
//import org.springframework.web.client.RestTemplate;
//
//import com.example.demo.DTO.ApplicationDTO;
//import com.example.demo.DTO.LoanDTO;
//import com.example.demo.DTO.ProductDTO;
//import com.example.demo.DTO.RequiredResponseDTO;
//import com.example.demo.entities.Loan;
//import com.example.demo.entities.enums.LoanStatus;
//import com.example.demo.exception.BusinessRuleViolationException;
//import com.example.demo.exception.ResourceNotFoundException;
//import com.example.demo.repository.DisbursementRepo;
//import com.example.demo.repository.LoanRepo;
//import com.example.demo.repository.ScheduleEntryRepo;
//import com.example.demo.service.LoanService;
//
//@Service
//public class LoanServiceImpl implements LoanService {
//
//    @Autowired
//    private LoanRepo loanRepo;
//
//    @Autowired
//    private ScheduleEntryRepo scheduleEntryRepo;
//
//    @Autowired
//    private DisbursementRepo disbursementRepo;
//
//    @Autowired
//    private RestTemplate restTemplate;
//
//    private static final String APPLICATION_SERVICE_URL =
//            "http://APPLICATION-SERVICE/applications/all";
//
////    private static final String PRODUCT_SERVICE_URL =
////            "http://PRODUCT-SERVICE/products/";
//
//    /* ============================
//       CREATE LOAN
//       ============================ */
//    @Override
//    public LoanDTO createLoan(LoanDTO dto) {
//
//        Loan loan = new Loan();
//        loan.setApplicationID(dto.getApplicationID());
//        loan.setProductID(dto.getProductID());
//        loan.setPrincipal(dto.getPrincipal());
//        loan.setTermMonths(dto.getTermMonths());
//        loan.setInterestRateAnnual(dto.getInterestRateAnnual());
//        loan.setStartDate(dto.getStartDate());
//        loan.setMaturityDate(dto.getMaturityDate());
//        loan.setStatus(dto.getStatus());
//
//        Loan saved = loanRepo.save(loan);
//        dto.setLoanId(saved.getLoanId());
//        return dto;
//    }
//
//    /* ============================
//       FETCH LOAN BY ID
//       ============================ */
//    @Override
//    public RequiredResponseDTO fetchLoanById(Long loanId) {
//
//        Loan loan = loanRepo.findById(loanId)
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Loan not found with ID: " + loanId));
//
//        RequiredResponseDTO response = new RequiredResponseDTO();
//        response.setLoan(convertToDTO(loan));
//
//        ApplicationDTO application =
//                restTemplate.getForObject(
//                        APPLICATION_SERVICE_URL + loan.getApplicationID(),
//                        ApplicationDTO.class);
//
//        ProductDTO product =
//                restTemplate.getForObject(
//                        PRODUCT_SERVICE_URL + loan.getProductID(),
//                        ProductDTO.class);
//
//        response.setApplication(application);
//        response.setProduct(product);
//
//        return response;
//    }
//
//    /* ============================
//       FETCH ALL LOANS
//       ============================ */
//    @Override
//    public List<RequiredResponseDTO> fetchAllLoans() {
//
//        List<RequiredResponseDTO> list = new ArrayList<>();
//
//        for (Loan loan : loanRepo.findAll()) {
//            list.add(fetchLoanById(loan.getLoanId()));
//        }
//        return list;
//    }
//
//    /* ============================
//       FETCH BY APPLICATION ID
//       ============================ */
//    @Override
//    public List<RequiredResponseDTO> fetchByApplicationId(Long applicationId) {
//
//        List<RequiredResponseDTO> list = new ArrayList<>();
//
//        for (Loan loan : loanRepo.findAll()) {
//            if (applicationId.equals(loan.getApplicationID())) {
//                list.add(fetchLoanById(loan.getLoanId()));
//            }
//        }
//        return list;
//    }
//
//    /* ============================
//       FETCH BY PRODUCT ID
//       ============================ */
//    @Override
//    public List<RequiredResponseDTO> fetchByProductId(Long productId) {
//
//        List<RequiredResponseDTO> list = new ArrayList<>();
//
//        for (Loan loan : loanRepo.findAll()) {
//            if (productId.equals(loan.getProductID())) {
//                list.add(fetchLoanById(loan.getLoanId()));
//            }
//        }
//        return list;
//    }
//
//    /* ============================
//       UPDATE LOAN STATUS
//       ============================ */
//    @Override
//    public LoanDTO updateLoanStatus(Long loanId, String status) {
//
//        Loan loan = loanRepo.findById(loanId)
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Loan not found with ID: " + loanId));
//
//        loan.setStatus(LoanStatus.valueOf(status.toUpperCase()));
//        loanRepo.save(loan);
//
//        return convertToDTO(loan);
//    }
//
//    /* ============================
//       DELETE LOAN (BUSINESS RULE ✅)
//       ============================ */
//    @Override
//    public String deleteLoan(Long loanId) {
//
//        Loan loan = loanRepo.findById(loanId)
//                .orElseThrow(() ->
//                        new ResourceNotFoundException(
//                                "Loan not found with ID: " + loanId));
//
//        boolean hasSchedule =
//                scheduleEntryRepo.existsByLoan_LoanId(loanId);
//
//        boolean hasDisbursement =
//                disbursementRepo.existsByLoan_LoanId(loanId);
//
//        // ✅ Both exist
//        if (hasSchedule && hasDisbursement) {
//            throw new BusinessRuleViolationException(
//                    "Data exists in both ScheduleEntry and Disbursement for this Loan. "
//                  + "Please delete them first before deleting the Loan.");
//        }
//
//        // ✅ Only schedule exists
//        if (hasSchedule) {
//            throw new BusinessRuleViolationException(
//                    "ScheduleEntry exists for this Loan. "
//                  + "Please delete ScheduleEntry before deleting the Loan.");
//        }
//
//        // ✅ Only disbursement exists
//        if (hasDisbursement) {
//            throw new BusinessRuleViolationException(
//                    "Disbursement exists for this Loan. "
//                  + "Please delete Disbursement before deleting the Loan.");
//        }
//
//        // ✅ Safe to delete
//        loanRepo.delete(loan);
//
//        return "Loan deleted successfully with ID: " + loanId;
//    }
//
//    /* ============================
//       ENTITY → DTO
//       ============================ */
//    private LoanDTO convertToDTO(Loan loan) {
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
 
import com.example.demo.DTO.ApplicationDTO;

import com.example.demo.DTO.LoanDTO;

import com.example.demo.DTO.LoanRequiredResponseDTO;

import com.example.demo.entities.Loan;

import com.example.demo.entities.enums.LoanStatus;

import com.example.demo.exception.BadRequestException;

import com.example.demo.exception.BusinessRuleViolationException;

import com.example.demo.exception.ResourceNotFoundException;

import com.example.demo.repository.DisbursementRepo;

import com.example.demo.repository.LoanRepo;

import com.example.demo.repository.ScheduleEntryRepo;

import com.example.demo.service.LoanService;
 
@Service

public class LoanServiceImpl implements LoanService {
 
    @Autowired

    private LoanRepo loanRepo;

    @Autowired

    private ScheduleEntryRepo scheduleEntryRepo;

    @Autowired

    private DisbursementRepo disbursementRepo;
    
    @Autowired

    private RestTemplate restTemplate;
 
        // ✅ Application MS – composite response

        private static final String[] APPLICATION_SERVICE_URLS = {

            "http://APPLICATION-SERVICE/loanAssistLite/applications/all",
            "http://APPLICATION-SERVICE/loanAssistLite/applications/allApplications",
            "http://APPLICATION-SERVICE/applications/all",
            "http://APPLICATION-SERVICE/applications/allApplications"
        };
 
    /* ============================

       ENTITY → DTO

       ============================ */

    private LoanDTO convertToDTO(Loan loan) {
 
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
 
    /* ============================

       DTO → ENTITY

       ============================ */

    private Loan convertToEntity(LoanDTO dto) {
 
        if (dto.getApplicationID() == null || dto.getProductID() == null) {

            throw new BadRequestException("Application ID and Product ID are required");

        }
 
        if (dto.getStatus() == null) {

            throw new BadRequestException("Loan status is required");

        }
 
        Loan loan = new Loan();

        loan.setApplicationID(dto.getApplicationID());

        loan.setProductID(dto.getProductID());

        loan.setPrincipal(dto.getPrincipal());

        loan.setTermMonths(dto.getTermMonths());

        loan.setInterestRateAnnual(dto.getInterestRateAnnual());

        loan.setStartDate(dto.getStartDate());

        loan.setMaturityDate(dto.getMaturityDate());

        loan.setStatus(dto.getStatus());
 
        return loan;

    }
 
    /* ============================

       BUILD AGGREGATED RESPONSE ✅

       ============================ */

    private LoanRequiredResponseDTO buildResponse(

            Loan loan,

            List<LoanRequiredResponseDTO> applicationResponses) {
 
        for (LoanRequiredResponseDTO appResp : applicationResponses) {
 
            ApplicationDTO app = appResp.getApplication();
 
            if (app != null && loan.getApplicationID().equals(app.getApplicationId())) {
 
                LoanRequiredResponseDTO response = new LoanRequiredResponseDTO();

                response.setLoan(convertToDTO(loan));

                response.setApplication(appResp.getApplication());

                response.setProduct(appResp.getProduct());

                response.setApplicant(appResp.getApplicant());
 
                return response;

            }

        }

        return null;

    }

    private LoanRequiredResponseDTO buildLoanOnlyResponse(Loan loan) {

        LoanRequiredResponseDTO response = new LoanRequiredResponseDTO();
        response.setLoan(convertToDTO(loan));
        return response;

    }

    private List<LoanRequiredResponseDTO> fetchApplicationResponsesSafe() {

        for (String url : APPLICATION_SERVICE_URLS) {

            try {

                LoanRequiredResponseDTO[] appResponses =
                        restTemplate.getForObject(url, LoanRequiredResponseDTO[].class);

                if (appResponses != null) {
                    return List.of(appResponses);
                }

            } catch (RestClientException ex) {
                // try next configured URL
            }
        }

        return new ArrayList<>();

    }
 
    /* ============================

       CREATE LOAN

       ============================ */

    @Override

    public LoanDTO createLoan(LoanDTO dto) {

        Loan savedLoan = loanRepo.save(convertToEntity(dto));

        return convertToDTO(savedLoan);

    }
 
    /* ============================

       FETCH BY LOAN ID

       ============================ */

    @Override

    public LoanRequiredResponseDTO fetchLoanById(Long loanId) {
 
        Loan loan = loanRepo.findById(loanId)

                .orElseThrow(() ->

                        new ResourceNotFoundException("Loan not found with ID: " + loanId));
 
        List<LoanRequiredResponseDTO> appList = fetchApplicationResponsesSafe();

        if (appList.isEmpty()) {
            return buildLoanOnlyResponse(loan);
        }

        LoanRequiredResponseDTO response = buildResponse(loan, appList);
        return response != null ? response : buildLoanOnlyResponse(loan);

    }
 
    /* ============================

       FETCH ALL LOANS ✅

       ============================ */

    @Override

    public List<LoanRequiredResponseDTO> fetchAllLoans() {
 
        List<LoanRequiredResponseDTO> result = new ArrayList<>();
 
        List<LoanRequiredResponseDTO> appList = fetchApplicationResponsesSafe();
 
        for (Loan loan : loanRepo.findAll()) {

            if (appList.isEmpty()) {
                result.add(buildLoanOnlyResponse(loan));
            } else {
                LoanRequiredResponseDTO response = buildResponse(loan, appList);
                result.add(response != null ? response : buildLoanOnlyResponse(loan));
            }

        }

        return result;

    }
 
    /* ============================

       FETCH BY APPLICATION ID ✅

       ============================ */

    @Override

    public List<LoanRequiredResponseDTO> fetchByApplicationId(Long applicationId) {
 
        List<LoanRequiredResponseDTO> result = new ArrayList<>();
 
        List<LoanRequiredResponseDTO> appList = fetchApplicationResponsesSafe();
 
        for (Loan loan : loanRepo.findAll()) {

            if (applicationId.equals(loan.getApplicationID())) {

                if (appList.isEmpty()) {
                    result.add(buildLoanOnlyResponse(loan));
                } else {
                    LoanRequiredResponseDTO response = buildResponse(loan, appList);
                    result.add(response != null ? response : buildLoanOnlyResponse(loan));
                }

            }

        }

        return result;

    }
 
    /* ============================

       ✅ FETCH BY PRODUCT ID (MISSING EARLIER)

       ============================ */

    @Override

    public List<LoanRequiredResponseDTO> fetchByProductId(Long productId) {
 
        List<LoanRequiredResponseDTO> result = new ArrayList<>();
 
        List<LoanRequiredResponseDTO> appList = fetchApplicationResponsesSafe();
 
        for (Loan loan : loanRepo.findAll()) {

            if (productId.equals(loan.getProductID())) {

                if (appList.isEmpty()) {
                    result.add(buildLoanOnlyResponse(loan));
                } else {
                    LoanRequiredResponseDTO response = buildResponse(loan, appList);
                    result.add(response != null ? response : buildLoanOnlyResponse(loan));
                }

            }

        }

        return result;

    }
 
    /* ============================

       UPDATE LOAN STATUS

       ============================ */

    @Override

    public LoanDTO updateLoanStatus(Long loanId, String status) {
 
        Loan loan = loanRepo.findById(loanId)

                .orElseThrow(() ->

                        new ResourceNotFoundException("Loan not found with ID: " + loanId));
 
        try {

            LoanStatus loanStatus = LoanStatus.valueOf(status.toUpperCase());

            loan.setStatus(loanStatus);

        } catch (IllegalArgumentException e) {

            throw new BadRequestException("Invalid loan status: " + status);

        }
 
        return convertToDTO(loanRepo.save(loan));

    }
    
    
    
    
 
    /* ============================

       DELETE LOAN

       ============================ */

    @Override

    public String deleteLoan(Long loanId) {
 
        if (!loanRepo.existsById(loanId)) {

            throw new ResourceNotFoundException(

                    "Loan not found with ID: " + loanId);

        }

                boolean hasSchedule = scheduleEntryRepo.existsByLoan_LoanId(loanId);

                boolean hasDisbursement = disbursementRepo.existsByLoan_LoanId(loanId);

                if (hasSchedule && hasDisbursement) {

                    throw new BusinessRuleViolationException(

                            "Disbursement and Schedule are dependent on Loan, so cannot delete Loan.");

                }

                if (hasSchedule) {

                    throw new BusinessRuleViolationException(

                            "Schedule is dependent on Loan, so cannot delete Loan.");

                }

                if (hasDisbursement) {

                    throw new BusinessRuleViolationException(

                            "Disbursement is dependent on Loan, so cannot delete Loan.");

                }
 
        loanRepo.deleteById(loanId);

        return "Loan deleted successfully with ID: " + loanId;

    }
    
 // ✅ ADD ONLY – UPDATE ANY LOAN FIELD
    @Override
    public LoanDTO updateLoanAnyField(Long loanId, LoanDTO dto) {

        Loan loan = loanRepo.findById(loanId)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Loan not found with ID: " + loanId));

        // ✅ whichever field comes, only that will change
        if (dto.getApplicationID() != null)
            loan.setApplicationID(dto.getApplicationID());

        if (dto.getProductID() != null)
            loan.setProductID(dto.getProductID());

        if (dto.getPrincipal() != null)
            loan.setPrincipal(dto.getPrincipal());

        if (dto.getTermMonths() != null)
            loan.setTermMonths(dto.getTermMonths());

        if (dto.getInterestRateAnnual() != null)
            loan.setInterestRateAnnual(dto.getInterestRateAnnual());

        if (dto.getStartDate() != null)
            loan.setStartDate(dto.getStartDate());

        if (dto.getMaturityDate() != null)
            loan.setMaturityDate(dto.getMaturityDate());

        if (dto.getStatus() != null)
            loan.setStatus(dto.getStatus());

        return convertToDTO(loanRepo.save(loan));
    }

}
 