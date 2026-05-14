package com.example.demo.controller;

import com.example.demo.dto.TaskDTO;
import com.example.demo.service.TaskService;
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
class TaskControllerTest {

    @Mock
    private TaskService taskService;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        TaskController controller = new TaskController();
        org.springframework.test.util.ReflectionTestUtils
                .setField(controller, "taskService", taskService);

        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
        objectMapper = new ObjectMapper();
    }

    @Test
    void createTask_shouldReturnCreated() throws Exception {

        // Input
        TaskDTO input = new TaskDTO();
        input.setAssignedTo(2L);
        input.setDescription("Visit branch");

        // Output
        TaskDTO output = new TaskDTO();
        output.setTaskId(100L);
        output.setAssignedTo(2L);

        when(taskService.createTask(any(TaskDTO.class))).thenReturn(output);

        mockMvc.perform(
                post("/loanAssistLite/tasks/add")   // ✅ CORRECT URL
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input))
        )
        .andExpect(status().isCreated())
        .andExpect(content().string(org.hamcrest.Matchers.containsString("100")));
    }
}