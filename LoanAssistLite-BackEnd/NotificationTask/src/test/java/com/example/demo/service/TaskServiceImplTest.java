package com.example.demo.service;

import com.example.demo.client.IdentityUserClient;
import com.example.demo.dto.TaskDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.Task;
import com.example.demo.exception.InvalidTaskDataException;
import com.example.demo.repository.TaskRepository;
import com.example.demo.serviceimpl.TaskServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TaskServiceImplTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private IdentityUserClient identityUserClient;

    @InjectMocks
    private TaskServiceImpl taskService;

    @Test
    void createTask_shouldThrowException_whenAssignedToMissing() {
        TaskDTO dto = new TaskDTO();
        dto.setDescription("Call customer");

        assertThrows(InvalidTaskDataException.class, () -> taskService.createTask(dto));
    }

    @Test
    void createTask_shouldReturnSavedTask_whenUserExists() {
        TaskDTO dto = new TaskDTO();
        dto.setAssignedTo(10L);
        dto.setDescription("Follow up payment");
        dto.setStatus("Pending");

        UserDTO userDTO = new UserDTO();
        userDTO.setUserId(10L);

        Task task = new Task();
        task.setTaskId(1L);
        task.setAssignedTo(10L);
        task.setDescription("Follow up payment");
        task.setStatus("Pending");

        when(identityUserClient.fetchUserById(10L)).thenReturn(userDTO);
        when(taskRepository.save(org.mockito.ArgumentMatchers.any(Task.class))).thenReturn(task);

        TaskDTO result = taskService.createTask(dto);
        assertEquals(1L, result.getTaskId());
        assertEquals(10L, result.getAssignedTo());
    }
}
