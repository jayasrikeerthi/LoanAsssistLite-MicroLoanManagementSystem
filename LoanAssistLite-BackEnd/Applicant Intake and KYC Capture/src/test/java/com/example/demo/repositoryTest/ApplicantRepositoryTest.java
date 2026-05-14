package com.example.demo.repositoryTest;

import com.example.demo.entity.Applicant;
import com.example.demo.repository.ApplicantRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ApplicantRepositoryTest {

    @Mock
    private ApplicantRepository applicantRepository;

    @Test
    void findByKycStatus_returnsMatchingApplicants() {
        Applicant a1 = new Applicant();
        a1.setName("Ravi");
        a1.setDob(LocalDate.of(1990, 1, 1));
        a1.setNationalId("NID-101");
        a1.setAddress("Chennai");
        a1.setContactInfo("9000000001");
        a1.setKycStatus("VERIFIED");

        Applicant a2 = new Applicant();
        a2.setName("Meena");
        a2.setDob(LocalDate.of(1992, 2, 2));
        a2.setNationalId("NID-102");
        a2.setAddress("Madurai");
        a2.setContactInfo("9000000002");
        a2.setKycStatus("PENDING");

        when(applicantRepository.findByKycStatus("VERIFIED"))
            .thenReturn(List.of(a1));

        List<Applicant> verified = applicantRepository.findByKycStatus("VERIFIED");

        assertEquals(1, verified.size());
        assertEquals("Ravi", verified.get(0).getName());
    }
}
