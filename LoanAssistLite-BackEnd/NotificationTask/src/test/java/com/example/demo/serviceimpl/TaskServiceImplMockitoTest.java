package com.example.demo.serviceimpl;

import com.example.demo.client.IdentityUserClient;
import com.example.demo.dto.TaskDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.Task;
import com.example.demo.exception.InvalidTaskDataException;
import com.example.demo.exception.TaskNotFoundException;
import com.example.demo.repository.TaskRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TaskServiceImplMockitoTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private IdentityUserClient identityUserClient;

    @InjectMocks
    private TaskServiceImpl taskService;

    @Test
    void createTask_shouldSaveWhenValid() {
        when(identityUserClient.fetchUserById(1L)).thenReturn(user(1L));
        when(taskRepository.save(any(Task.class))).thenReturn(task(1L, 1L, "Pending"));
        assertEquals(1L, taskService.createTask(dto(1L, 1L, "Pending")).getTaskId());
    }

    @Test
    void createTask_shouldThrowWhenDtoNull() {
        assertThrows(InvalidTaskDataException.class, () -> taskService.createTask(null));
    }

    @Test
    void createTask_shouldThrowWhenDescriptionNull() {
        TaskDTO dto = dto(1L, 1L, "Pending");
        dto.setDescription(null);
        assertThrows(InvalidTaskDataException.class, () -> taskService.createTask(dto));
    }

    @Test
    void createTask_shouldThrowWhenAssignedToNull() {
        TaskDTO dto = dto(1L, null, "Pending");
        assertThrows(InvalidTaskDataException.class, () -> taskService.createTask(dto));
    }

    @Test
    void getTaskById_shouldReturnDto() {
        when(taskRepository.findById(2L)).thenReturn(Optional.of(task(2L, 2L, "Pending")));
        when(identityUserClient.fetchUserById(2L)).thenReturn(user(2L));
        assertEquals(2L, taskService.getTaskById(2L).getTaskId());
    }

    @Test
    void getTaskById_shouldThrowWhenMissing() {
        when(taskRepository.findById(2L)).thenReturn(Optional.empty());
        assertThrows(TaskNotFoundException.class, () -> taskService.getTaskById(2L));
    }

    @Test
    void getAllTasks_shouldReturnList() {
        when(taskRepository.findAll()).thenReturn(List.of(task(3L, 3L, "Pending"), task(4L, 4L, "Completed")));
        when(identityUserClient.fetchUserById(3L)).thenReturn(user(3L));
        when(identityUserClient.fetchUserById(4L)).thenReturn(user(4L));
        assertEquals(2, taskService.getAllTasks().size());
    }

    @Test
    void getAllTasks_shouldReturnEmptyList() {
        when(taskRepository.findAll()).thenReturn(List.of());
        assertEquals(0, taskService.getAllTasks().size());
    }

    @Test
    void updateTask_shouldReturnUpdatedDto() {
        when(taskRepository.findById(5L)).thenReturn(Optional.of(task(5L, 5L, "Pending")));
        when(identityUserClient.fetchUserById(5L)).thenReturn(user(5L));
        when(taskRepository.save(any(Task.class))).thenReturn(task(5L, 5L, "Completed"));
        assertEquals("Completed", taskService.updateTask(5L, dto(5L, 5L, "Completed")).getStatus());
    }

    @Test
    void updateTask_shouldThrowWhenMissing() {
        when(taskRepository.findById(5L)).thenReturn(Optional.empty());
        assertThrows(TaskNotFoundException.class, () -> taskService.updateTask(5L, dto(5L, 5L, "Completed")));
    }

    @Test
    void updateTask_shouldThrowWhenAssignedToMissing() {
        when(taskRepository.findById(5L)).thenReturn(Optional.of(task(5L, 5L, "Pending")));
        TaskDTO dto = dto(5L, null, "Completed");
        assertThrows(InvalidTaskDataException.class, () -> taskService.updateTask(5L, dto));
    }

    @Test
    void deleteTask_shouldReturnMessage() {
        when(taskRepository.existsById(6L)).thenReturn(true);
        assertEquals("Task deleted successfully with id: 6", taskService.deleteTask(6L));
    }

    @Test
    void deleteTask_shouldThrowWhenMissing() {
        when(taskRepository.existsById(6L)).thenReturn(false);
        assertThrows(TaskNotFoundException.class, () -> taskService.deleteTask(6L));
    }

    @Test
    void getTasksByUser_shouldReturnList() {
        when(taskRepository.findByAssignedTo(7L)).thenReturn(List.of(task(7L, 7L, "Pending")));
        when(identityUserClient.fetchUserById(7L)).thenReturn(user(7L));
        assertEquals(1, taskService.getTasksByUser(7L).size());
    }

    @Test
    void getTasksByStatus_shouldReturnList() {
        when(taskRepository.findByStatus("Pending")).thenReturn(List.of(task(8L, 8L, "Pending")));
        when(identityUserClient.fetchUserById(8L)).thenReturn(user(8L));
        assertEquals(1, taskService.getTasksByStatus("Pending").size());
    }

    @Test
    void getOverdueTasks_shouldReturnList() {
        when(taskRepository.findByDueDateBeforeAndStatusNot(any(LocalDateTime.class), org.mockito.ArgumentMatchers.eq("Completed")))
                .thenReturn(List.of(task(9L, 9L, "Pending")));
        when(identityUserClient.fetchUserById(9L)).thenReturn(user(9L));
        assertEquals(1, taskService.getOverdueTasks().size());
    }

    @Test
    void getOverdueTasks_shouldReturnEmptyList() {
        when(taskRepository.findByDueDateBeforeAndStatusNot(any(LocalDateTime.class), org.mockito.ArgumentMatchers.eq("Completed")))
                .thenReturn(List.of());
        assertEquals(0, taskService.getOverdueTasks().size());
    }

    @Test
    void getTaskById_shouldEnrichAssignedUser() {
        when(taskRepository.findById(10L)).thenReturn(Optional.of(task(10L, 10L, "Pending")));
        when(identityUserClient.fetchUserById(10L)).thenReturn(user(10L));
        assertNotNull(taskService.getTaskById(10L).getAssignedUser());
    }

    private Task task(Long id, Long assignedTo, String status) {
        Task task = new Task();
        task.setTaskId(id);
        task.setAssignedTo(assignedTo);
        task.setRelatedEntityId(200L + id);
        task.setDescription("Task " + id);
        task.setDueDate(LocalDateTime.of(2026, 4, 2, 9, 0));
        task.setStatus(status);
        return task;
    }

    private TaskDTO dto(Long id, Long assignedTo, String status) {
        TaskDTO dto = new TaskDTO();
        dto.setTaskId(id);
        dto.setAssignedTo(assignedTo);
        dto.setRelatedEntityId(200L + (id == null ? 0 : id));
        dto.setDescription("Task " + id);
        dto.setDueDate(LocalDateTime.of(2026, 4, 2, 9, 0));
        dto.setStatus(status);
        return dto;
    }

    private UserDTO user(Long id) {
        UserDTO dto = new UserDTO();
        dto.setUserId(id);
        dto.setName("User " + id);
        return dto;
    }
}
