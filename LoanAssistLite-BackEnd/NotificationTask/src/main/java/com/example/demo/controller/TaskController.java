package com.example.demo.controller;

import com.example.demo.dto.TaskDTO;
import com.example.demo.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/loanAssistLite/tasks")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @PostMapping("/add")
    public ResponseEntity<String> createTask(@RequestBody TaskDTO dto) {
        TaskDTO created = taskService.createTask(dto);
        return new ResponseEntity<>("Task with id " + created.getTaskId() + " has been created successfully", HttpStatus.CREATED);
    }

    @GetMapping("taskId/{id}")
    public TaskDTO getTask(@PathVariable Long id) { return taskService.getTaskById(id); }

    @GetMapping("/all")
    public List<TaskDTO> getAllTasks() { return taskService.getAllTasks(); }

    @PutMapping("update/{id}")
    public ResponseEntity<String> updateTask(@PathVariable Long id, @RequestBody TaskDTO dto) {
        taskService.updateTask(id, dto);
        return ResponseEntity.ok("Task with id " + id + " has been updated successfully");
    }

    @DeleteMapping("delete/{id}")
    public String deleteTask(@PathVariable Long id) { return taskService.deleteTask(id); }

    @GetMapping("/userId/{userId}")
    public List<TaskDTO> getTasksByUser(@PathVariable Long userId) { return taskService.getTasksByUser(userId); }

    @GetMapping("/status/{status}")
    public List<TaskDTO> getTasksByStatus(@PathVariable String status) { return taskService.getTasksByStatus(status); }

    @GetMapping("/overdue")
    public List<TaskDTO> getOverdueTasks() { return taskService.getOverdueTasks(); }
}
