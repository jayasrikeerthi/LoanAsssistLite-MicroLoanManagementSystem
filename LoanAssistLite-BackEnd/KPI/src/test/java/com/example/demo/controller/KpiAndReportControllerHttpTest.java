package com.example.demo.controller;

import com.example.demo.dto.KpiDto;
import com.example.demo.dto.ReportDto;
import com.example.demo.entities.Report.ReportScope;
import com.example.demo.service.KpiService;
import com.example.demo.service.ReportService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class KpiAndReportControllerHttpTest {

    @Mock
    private KpiService kpiService;

    @Mock
    private ReportService reportService;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        KpiController kpiController = new KpiController();
        ReflectionTestUtils.setField(kpiController, "kpiService", kpiService);

        ReportController reportController = new ReportController();
        ReflectionTestUtils.setField(reportController, "reportService", reportService);

        mockMvc = MockMvcBuilders.standaloneSetup(kpiController, reportController).build();
        objectMapper = new ObjectMapper().findAndRegisterModules();
    }

    @Test
    void createKpi_shouldReturnCreated() throws Exception {
        KpiDto output = kpiDto(1L, "Repayment");
        when(kpiService.createKpi(any(KpiDto.class))).thenReturn(output);

        mockMvc.perform(post("/loanAssistLite/kpi/add")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(kpiDto(null, "Repayment"))))
                .andExpect(status().isCreated())
            .andExpect(content().string(org.hamcrest.Matchers.containsString("1")));
    }

    @Test
    void updateKpi_shouldReturnOk() throws Exception {
        when(kpiService.updateKpi(org.mockito.ArgumentMatchers.eq(2L), any(KpiDto.class))).thenReturn(kpiDto(2L, "Portfolio"));

        mockMvc.perform(put("/loanAssistLite/kpi/update/2")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(kpiDto(2L, "Portfolio"))))
                .andExpect(status().isOk())
            .andExpect(content().string(org.hamcrest.Matchers.containsString("2")));
    }

    @Test
    void getKpiById_shouldReturnOk() throws Exception {
        when(kpiService.getKpiById(3L)).thenReturn(kpiDto(3L, "PAR"));

        mockMvc.perform(get("/loanAssistLite/kpi/3"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kpiId").value(3L));
    }

    @Test
    void getAllKpis_shouldReturnOk() throws Exception {
        when(kpiService.getAllKpis()).thenReturn(List.of(kpiDto(1L, "A"), kpiDto(2L, "B")));

        mockMvc.perform(get("/loanAssistLite/kpi/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("A"))
                .andExpect(jsonPath("$[1].name").value("B"));
    }

    @Test
    void deleteKpi_shouldReturnOk() throws Exception {
        when(kpiService.deleteKpi(4L)).thenReturn("KPI deleted successfully with id: 4");

        mockMvc.perform(delete("/loanAssistLite/kpi/delete/4"))
                .andExpect(status().isOk())
            .andExpect(content().string("KPI deleted successfully"));
    }

    @Test
    void createReport_shouldReturnCreated() throws Exception {
        when(reportService.createReport(any(ReportDto.class))).thenReturn(reportDto(10L, ReportScope.PORTFOLIO));

        mockMvc.perform(post("/loanAssistLite/report/add")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reportDto(null, ReportScope.PORTFOLIO))))
                .andExpect(status().isCreated())
            .andExpect(content().string(org.hamcrest.Matchers.containsString("10")));
    }

    @Test
    void updateReport_shouldReturnOk() throws Exception {
        when(reportService.updateReport(org.mockito.ArgumentMatchers.eq(11L), any(ReportDto.class))).thenReturn(reportDto(11L, ReportScope.DELINQUENCY));

        mockMvc.perform(put("/loanAssistLite/report/update/11")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reportDto(11L, ReportScope.DELINQUENCY))))
                .andExpect(status().isOk())
            .andExpect(content().string(org.hamcrest.Matchers.containsString("11")));
    }

    @Test
    void getReportById_shouldReturnOk() throws Exception {
        when(reportService.getReportById(12L)).thenReturn(reportDto(12L, ReportScope.DISBURSEMENT));

        mockMvc.perform(get("/loanAssistLite/report/12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reportId").value(12L));
    }

    @Test
    void getAllReports_shouldReturnOk() throws Exception {
        when(reportService.getAllReports()).thenReturn(List.of(reportDto(13L, ReportScope.PORTFOLIO), reportDto(14L, ReportScope.DELINQUENCY)));

        mockMvc.perform(get("/loanAssistLite/report/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].scope").value("PORTFOLIO"))
                .andExpect(jsonPath("$[1].scope").value("DELINQUENCY"));
    }

    @Test
    void deleteReport_shouldReturnOk() throws Exception {
        when(reportService.deleteReport(15L)).thenReturn("Report deleted successfully with id: 15");

        mockMvc.perform(delete("/loanAssistLite/report/delete/15"))
                .andExpect(status().isOk())
            .andExpect(content().string("Report deleted successfully"));
    }

    private KpiDto kpiDto(Long id, String name) {
        KpiDto dto = new KpiDto();
        dto.setKpiId(id);
        dto.setName(name);
        dto.setDefinition(name + " definition");
        dto.setTarget(100.0);
        dto.setCurrentValue(80.0);
        dto.setReportingPeriod("Monthly");
        return dto;
    }

    private ReportDto reportDto(Long id, ReportScope scope) {
        ReportDto dto = new ReportDto();
        dto.setReportId(id);
        dto.setScope(scope);
        dto.setParametersJSON("{}");
        dto.setGeneratedBy(1L);
        dto.setGeneratedAt(LocalDateTime.of(2026, 4, 1, 10, 0));
        dto.setReportURI("/reports/test.csv");
        return dto;
    }
}
