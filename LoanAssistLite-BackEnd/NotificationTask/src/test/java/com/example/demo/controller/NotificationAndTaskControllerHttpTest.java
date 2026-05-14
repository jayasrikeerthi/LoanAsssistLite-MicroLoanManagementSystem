package com.example.demo.controller;

import com.example.demo.dto.NotificationDTO;
import com.example.demo.dto.TaskDTO;
import com.example.demo.service.NotificationService;
import com.example.demo.service.TaskService;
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
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class NotificationAndTaskControllerHttpTest {

    @Mock
    private NotificationService notificationService;

    @Mock
    private TaskService taskService;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {

        NotificationController notificationController = new NotificationController();
        ReflectionTestUtils.setField(notificationController, "notificationService", notificationService);

        TaskController taskController = new TaskController();
        ReflectionTestUtils.setField(taskController, "taskService", taskService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(notificationController, taskController)
                .build();

        objectMapper = new ObjectMapper().findAndRegisterModules();
    }

    /* ================= NOTIFICATION TESTS ================= */

    @Test
    void createNotification_shouldReturnCreated() throws Exception {

        when(notificationService.createNotification(any(NotificationDTO.class)))
                .thenReturn(notificationDto(1L));

        mockMvc.perform(
                post("/loanAssistLite/notifications/add")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(notificationDto(null)))
        )
        .andExpect(status().isCreated())
        .andExpect(content().string(
                org.hamcrest.Matchers.containsString("1")
        ));
    }

    @Test
    void updateNotification_shouldReturnOk() throws Exception {

        when(notificationService.updateNotification(eq(2L), any(NotificationDTO.class)))
                .thenReturn(notificationDto(2L));

        mockMvc.perform(
                put("/loanAssistLite/notifications/update/2")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(notificationDto(2L)))
        )
        .andExpect(status().isOk())
        .andExpect(content().string(
                org.hamcrest.Matchers.containsString("2")
        ));
    }

    @Test
    void getNotificationById_shouldReturnOk() throws Exception {

        when(notificationService.getNotificationById(3L))
                .thenReturn(notificationDto(3L));

        mockMvc.perform(get("/loanAssistLite/notifications/notificationId/3"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.notificationId").value(3L));
    }

    @Test
    void getAllNotifications_shouldReturnOk() throws Exception {

        when(notificationService.getAllNotifications())
                .thenReturn(List.of(notificationDto(4L), notificationDto(5L)));

        mockMvc.perform(get("/loanAssistLite/notifications/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].notificationId").value(4L))
                .andExpect(jsonPath("$[1].notificationId").value(5L));
    }

    @Test
    void deleteNotification_shouldReturnOk() throws Exception {

        when(notificationService.deleteNotification(6L))
                .thenReturn("Notification deleted successfully");

        mockMvc.perform(delete("/loanAssistLite/notifications/delete/6"))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        org.hamcrest.Matchers.containsString("Notification deleted successfully")
                ));
    }

    /* ================= TASK TESTS ================= */

    @Test
    void createTask_shouldReturnCreated() throws Exception {

        when(taskService.createTask(any(TaskDTO.class)))
                .thenReturn(taskDto(7L));

        mockMvc.perform(
                post("/loanAssistLite/tasks/add")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(taskDto(null)))
        )
        .andExpect(status().isCreated())
        .andExpect(content().string(
                org.hamcrest.Matchers.containsString("7")
        ));
    }

    @Test
    void getTaskById_shouldReturnOk() throws Exception {

        when(taskService.getTaskById(8L))
                .thenReturn(taskDto(8L));

        mockMvc.perform(get("/loanAssistLite/tasks/taskId/8"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.taskId").value(8L));
    }

    @Test
    void getAllTasks_shouldReturnOk() throws Exception {

        when(taskService.getAllTasks())
                .thenReturn(List.of(taskDto(9L), taskDto(10L)));

        mockMvc.perform(get("/loanAssistLite/tasks/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].taskId").value(9L))
                .andExpect(jsonPath("$[1].taskId").value(10L));
    }

    @Test
    void updateTask_shouldReturnOk() throws Exception {

        when(taskService.updateTask(eq(11L), any(TaskDTO.class)))
                .thenReturn(taskDto(11L));

        mockMvc.perform(
                put("/loanAssistLite/tasks/update/11")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(taskDto(11L)))
        )
        .andExpect(status().isOk())
        .andExpect(content().string(
                org.hamcrest.Matchers.containsString("11")
        ));
    }

    @Test
    void deleteTask_shouldReturnOk() throws Exception {

        when(taskService.deleteTask(12L))
                .thenReturn("Task deleted successfully with id: 12");

        mockMvc.perform(delete("/loanAssistLite/tasks/delete/12"))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        org.hamcrest.Matchers.containsString("12")
                ));
    }

    @Test
    void getTasksByUser_shouldReturnOk() throws Exception {

        when(taskService.getTasksByUser(13L))
                .thenReturn(List.of(taskDto(13L)));

        mockMvc.perform(get("/loanAssistLite/tasks/userId/13"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].assignedTo").value(21L));
    }

    @Test
    void getTasksByStatus_shouldReturnOk() throws Exception {

        when(taskService.getTasksByStatus("Pending"))
                .thenReturn(List.of(taskDto(14L)));

        mockMvc.perform(get("/loanAssistLite/tasks/status/Pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("Pending"));
    }

    @Test
    void getOverdueTasks_shouldReturnOk() throws Exception {

        when(taskService.getOverdueTasks())
                .thenReturn(List.of(taskDto(15L)));

        mockMvc.perform(get("/loanAssistLite/tasks/overdue"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].taskId").value(15L));
    }

    /* ================= TEST DATA ================= */

    private NotificationDTO notificationDto(Long id) {
        NotificationDTO dto = new NotificationDTO();
        dto.setNotificationId(id);
        dto.setUserId(20L);
        dto.setEntityId(200L);
        dto.setMessage("Reminder");
        dto.setCategory("Payment");
        dto.setStatus("Pending");
        dto.setCreatedAt(LocalDateTime.of(2026, 4, 1, 10, 0));
        return dto;
    }

    private TaskDTO taskDto(Long id) {
        TaskDTO dto = new TaskDTO();
        dto.setTaskId(id);
        dto.setAssignedTo(21L);
        dto.setRelatedEntityId(210L);
        dto.setDescription("Call borrower");
        dto.setDueDate(LocalDateTime.of(2026, 4, 2, 10, 0));
        dto.setStatus("Pending");
        return dto;
    }
}