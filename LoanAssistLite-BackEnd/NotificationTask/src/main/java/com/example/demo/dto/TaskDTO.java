package com.example.demo.dto;

import java.time.LocalDateTime;

public class TaskDTO
{
    private Long taskId;
    private Long assignedTo;
    private Long relatedEntityId;
    private String description;
    private LocalDateTime dueDate;
    private String status;

    // Include user details from Identity microservice
    private UserDTO assignedUser;

    public TaskDTO() {}

    // Getters and Setters
    public Long getTaskId() { return taskId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }

    public Long getAssignedTo() { return assignedTo; }
    public void setAssignedTo(Long assignedTo) { this.assignedTo = assignedTo; }

    public Long getRelatedEntityId() { return relatedEntityId; }
    public void setRelatedEntityId(Long relatedEntityId) { this.relatedEntityId = relatedEntityId; }


    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getDueDate() { return dueDate; }
    public void setDueDate(LocalDateTime dueDate) { this.dueDate = dueDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public UserDTO getAssignedUser() { return assignedUser; }
    public void setAssignedUser(UserDTO assignedUser) { this.assignedUser = assignedUser; }
}
