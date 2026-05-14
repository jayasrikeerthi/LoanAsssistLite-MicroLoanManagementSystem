package com.example.demo.repository;

import com.example.demo.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByAssignedTo(Long userId);
    List<Task> findByStatus(String status);
    List<Task> findByCategoryIgnoreCase(String category);
    List<Task> findByDueDateBeforeAndStatusNot(LocalDateTime date, String status);
}
