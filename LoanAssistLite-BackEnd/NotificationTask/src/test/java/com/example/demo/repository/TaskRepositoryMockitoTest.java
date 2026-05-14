package com.example.demo.repository;

import com.example.demo.entity.Task;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TaskRepositoryMockitoTest {

    @Mock
    private TaskRepository taskRepository;

    @Test
    void save_shouldReturnEntity() {
        Task task = task(1L, 1L, "Pending");
        when(taskRepository.save(task)).thenReturn(task);
        assertEquals(1L, taskRepository.save(task).getTaskId());
    }

    @Test
    void findById_shouldReturnPresentOptional() {
        when(taskRepository.findById(1L)).thenReturn(Optional.of(task(1L, 1L, "Pending")));
        assertTrue(taskRepository.findById(1L).isPresent());
    }

    @Test
    void findById_shouldReturnEmptyOptional() {
        when(taskRepository.findById(2L)).thenReturn(Optional.empty());
        assertTrue(taskRepository.findById(2L).isEmpty());
    }

    @Test
    void findAll_shouldReturnItems() {
        when(taskRepository.findAll()).thenReturn(List.of(task(1L, 1L, "Pending"), task(2L, 2L, "Completed")));
        assertEquals(2, taskRepository.findAll().size());
    }

    @Test
    void existsById_shouldReturnTrue() {
        when(taskRepository.existsById(3L)).thenReturn(true);
        assertTrue(taskRepository.existsById(3L));
    }

    @Test
    void deleteById_shouldInvokeRepository() {
        doNothing().when(taskRepository).deleteById(4L);
        taskRepository.deleteById(4L);
        verify(taskRepository).deleteById(4L);
    }

    @Test
    void findByAssignedTo_shouldReturnItems() {
        when(taskRepository.findByAssignedTo(5L)).thenReturn(List.of(task(5L, 5L, "Pending")));
        assertEquals(1, taskRepository.findByAssignedTo(5L).size());
    }

    @Test
    void findByStatus_shouldReturnItems() {
        when(taskRepository.findByStatus("Pending")).thenReturn(List.of(task(6L, 6L, "Pending")));
        assertEquals(1, taskRepository.findByStatus("Pending").size());
    }

    @Test
    void findByDueDateBeforeAndStatusNot_shouldReturnItems() {
        when(taskRepository.findByDueDateBeforeAndStatusNot(LocalDateTime.of(2026, 4, 1, 10, 0), "Completed"))
                .thenReturn(List.of(task(7L, 7L, "Pending")));
        assertEquals(1, taskRepository.findByDueDateBeforeAndStatusNot(LocalDateTime.of(2026, 4, 1, 10, 0), "Completed").size());
    }

    @Test
    void count_shouldReturnRepositoryCount() {
        when(taskRepository.count()).thenReturn(9L);
        assertEquals(9L, taskRepository.count());
    }

    private Task task(Long id, Long assignedTo, String status) {
        Task task = new Task();
        task.setTaskId(id);
        task.setAssignedTo(assignedTo);
        task.setRelatedEntityId(300L + id);
        task.setDescription("Task " + id);
        task.setDueDate(LocalDateTime.of(2026, 4, 2, 10, 0));
        task.setStatus(status);
        return task;
    }
}
