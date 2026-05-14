package com.example.demo.serviceimpl;

import com.example.demo.audit.AuditableAction;
import com.example.demo.client.IdentityUserClient;
import com.example.demo.dto.TaskDTO;
import com.example.demo.entity.Task;
import com.example.demo.exception.TaskNotFoundException;
import com.example.demo.exception.InvalidTaskDataException;
import com.example.demo.repository.TaskRepository;
import com.example.demo.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class TaskServiceImpl implements TaskService {

    private static final Set<String> ALLOWED_CATEGORIES = Set.of("APPLICATION", "PAYMENT", "COLLECTION");

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private IdentityUserClient identityUserClient;

    @Override
    @AuditableAction(action = "CREATE", resource = "TASK")
    public TaskDTO createTask(TaskDTO dto) {
        if (dto == null || dto.getDescription() == null || dto.getAssignedTo() == null) {
            throw new InvalidTaskDataException("Description and AssignedTo cannot be null");
        }
        identityUserClient.fetchUserById(dto.getAssignedTo());
        Task task = mapToEntity(dto);
        Task saved = taskRepository.save(task);
        return mapToDto(saved);
    }

    @Override
    public TaskDTO getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException("Task not found with id: " + id));
        return mapToDto(task);
    }

    @Override
    public List<TaskDTO> getAllTasks() {
        return taskRepository.findAll().stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    @AuditableAction(action = "UPDATE", resource = "TASK")
    public TaskDTO updateTask(Long id, TaskDTO dto) {
        Task existing = taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException("Task not found with id: " + id));

        if (dto.getAssignedTo() == null) {
            throw new InvalidTaskDataException("AssignedTo cannot be null");
        }
        identityUserClient.fetchUserById(dto.getAssignedTo());

        existing.setAssignedTo(dto.getAssignedTo());
        existing.setRelatedEntityId(dto.getRelatedEntityId());
        existing.setDescription(dto.getDescription());
        existing.setDueDate(dto.getDueDate());
        existing.setStatus(dto.getStatus());

        Task saved = taskRepository.save(existing);
        return mapToDto(saved);
    }

    @Override
    @AuditableAction(action = "DELETE", resource = "TASK")
    public String deleteTask(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new TaskNotFoundException("Task not found with id: " + id);
        }
        taskRepository.deleteById(id);
        return "Task deleted successfully with id: " + id;
    }

    @Override
    public List<TaskDTO> getTasksByUser(Long userId) {
        return taskRepository.findByAssignedTo(userId).stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    public List<TaskDTO> getTasksByStatus(String status) {
        return taskRepository.findByStatus(status).stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    public List<TaskDTO> getOverdueTasks() {
        return taskRepository.findByDueDateBeforeAndStatusNot(LocalDateTime.now(), "Completed")
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    private TaskDTO mapToDto(Task task) {
        TaskDTO dto = new TaskDTO();
        dto.setTaskId(task.getTaskId());
        dto.setAssignedTo(task.getAssignedTo());
        dto.setRelatedEntityId(task.getRelatedEntityId());
        dto.setDescription(task.getDescription());
        dto.setDueDate(task.getDueDate());
        dto.setStatus(task.getStatus());
        if (task.getAssignedTo() != null) {
            try {
                dto.setAssignedUser(identityUserClient.fetchUserById(task.getAssignedTo()));
            } catch (RuntimeException ignored) {
                dto.setAssignedUser(null);
            }
        }
        return dto;
    }

    private Task mapToEntity(TaskDTO dto) {
        Task task = new Task();
        task.setTaskId(dto.getTaskId());
        task.setAssignedTo(dto.getAssignedTo());
        task.setRelatedEntityId(dto.getRelatedEntityId());
        task.setDescription(dto.getDescription());
        task.setDueDate(dto.getDueDate());
        task.setStatus(dto.getStatus());
        return task;
    }

    private String normalizeCategory(String category) {
        String normalized = category == null ? "APPLICATION" : category.trim().toUpperCase();
        if (!ALLOWED_CATEGORIES.contains(normalized)) {
            throw new InvalidTaskDataException("Category must be one of: Application, Payment, Collection");
        }
        return normalized;
    }
}
