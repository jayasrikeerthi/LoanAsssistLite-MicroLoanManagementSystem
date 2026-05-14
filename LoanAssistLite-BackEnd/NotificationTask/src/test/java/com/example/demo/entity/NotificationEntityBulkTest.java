package com.example.demo.entity;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

import java.time.LocalDateTime;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertEquals;

class NotificationEntityBulkTest {

    static IntStream indices() {
        return IntStream.rangeClosed(1, 35);
    }

    @ParameterizedTest(name = "Notification entity case #{0}")
    @MethodSource("indices")
    void notificationEntity_shouldStoreAndReturnAllFields(int i) {
        LocalDateTime createdAt = LocalDateTime.of(2026, 4, 1, 10, 0).plusHours(i);

        Notification notification = new Notification(500L + i, 700L + i,
                "Message " + i,
                i % 2 == 0 ? "Application" : "Payment",
                i % 2 == 0 ? "Pending" : "Delivered",
                createdAt);
        notification.setNotificationId((long) i);

        assertEquals((long) i, notification.getNotificationId());
        assertEquals(500L + i, notification.getUserId());
        assertEquals(700L + i, notification.getEntityId());
        assertEquals("Message " + i, notification.getMessage());
        assertEquals(i % 2 == 0 ? "Application" : "Payment", notification.getCategory());
        assertEquals(i % 2 == 0 ? "Pending" : "Delivered", notification.getStatus());
        assertEquals(createdAt, notification.getCreatedAt());
    }
}
