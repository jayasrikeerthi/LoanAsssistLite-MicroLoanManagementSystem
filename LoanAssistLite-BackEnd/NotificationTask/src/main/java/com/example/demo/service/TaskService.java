package com.example.demo.service;

import com.example.demo.dto.TaskDTO;
import java.util.List;

public interface TaskService {
    TaskDTO createTask(TaskDTO dto);
    TaskDTO getTaskById(Long id);
    List<TaskDTO> getAllTasks();
    TaskDTO updateTask(Long id, TaskDTO dto);
    String deleteTask(Long id);
    List<TaskDTO> getTasksByUser(Long userId);
    List<TaskDTO> getTasksByStatus(String status);
    List<TaskDTO> getOverdueTasks();
}
