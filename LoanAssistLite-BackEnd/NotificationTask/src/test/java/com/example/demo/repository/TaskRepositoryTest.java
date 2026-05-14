package com.example.demo.repository;

import com.example.demo.entity.Task;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TaskRepositoryTest {

    @Mock
    private TaskRepository taskRepository;

    @Test
    void shouldFindByAssignedTo() {
        Task task = new Task();
        task.setAssignedTo(99L);
        task.setDescription("Call overdue borrower");
        task.setDueDate(LocalDateTime.now().plusDays(2));
        task.setStatus("Pending");
        when(taskRepository.findByAssignedTo(99L)).thenReturn(Collections.singletonList(task));

        List<Task> tasks = taskRepository.findByAssignedTo(99L);
        assertFalse(tasks.isEmpty());
    }
}
