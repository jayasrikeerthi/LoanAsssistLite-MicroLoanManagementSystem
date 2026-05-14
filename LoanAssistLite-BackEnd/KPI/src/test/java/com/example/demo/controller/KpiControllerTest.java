package com.example.demo.controller;

import com.example.demo.dto.KpiDto;
import com.example.demo.service.KpiService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class KpiControllerTest {

    @Mock
    private KpiService kpiService;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        KpiController controller = new KpiController();
        org.springframework.test.util.ReflectionTestUtils.setField(controller, "kpiService", kpiService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
        objectMapper = new ObjectMapper();
    }

    @Test
    void createKpi_shouldReturnCreated() throws Exception {
        KpiDto input = new KpiDto();
        input.setName("On-Time Repayment");
        input.setTarget(95.0);
        input.setCurrentValue(90.0);

        KpiDto output = new KpiDto();
        output.setKpiId(1L);
        output.setName("On-Time Repayment");
        output.setTarget(95.0);
        output.setCurrentValue(90.0);

        when(kpiService.createKpi(any(KpiDto.class))).thenReturn(output);

        mockMvc.perform(post("/loanAssistLite/kpi/add")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isCreated())
            .andExpect(content().string(org.hamcrest.Matchers.containsString("1")));
    }
}
