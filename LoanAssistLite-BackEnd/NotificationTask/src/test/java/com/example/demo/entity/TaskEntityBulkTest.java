package com.example.demo.entity;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

import java.time.LocalDateTime;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertEquals;

class TaskEntityBulkTest {

    static IntStream indices() {
        return IntStream.rangeClosed(1, 35);
    }

    @ParameterizedTest(name = "Task entity case #{0}")
    @MethodSource("indices")
    void taskEntity_shouldStoreAndReturnAllFields(int i) {
        LocalDateTime due = LocalDateTime.of(2026, 4, 1, 9, 0).plusDays(i);

        Task task = new Task((long) i, 200L + i, 300L + i,
                "Task description " + i, due, i % 2 == 0 ? "Pending" : "Completed");

        assertEquals((long) i, task.getTaskId());
        assertEquals(200L + i, task.getAssignedTo());
        assertEquals(300L + i, task.getRelatedEntityId());
        assertEquals("Task description " + i, task.getDescription());
        assertEquals(due, task.getDueDate());
        assertEquals(i % 2 == 0 ? "Pending" : "Completed", task.getStatus());
    }
}
