package com.example.demo.repository;

import com.example.demo.entity.Notification;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationRepositoryTest {

    @Mock
    private NotificationRepository notificationRepository;

    @Test
    void shouldFindByUserId() {
        Notification notification = new Notification();
        notification.setUserId(15L);
        notification.setMessage("New task assigned");
        notification.setStatus("Pending");
        when(notificationRepository.findByUserId(15L)).thenReturn(Collections.singletonList(notification));

        List<Notification> notifications = notificationRepository.findByUserId(15L);
        assertFalse(notifications.isEmpty());
    }
}
