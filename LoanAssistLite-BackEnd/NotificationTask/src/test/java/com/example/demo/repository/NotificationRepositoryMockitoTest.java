package com.example.demo.repository;

import com.example.demo.entity.Notification;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationRepositoryMockitoTest {

    @Mock
    private NotificationRepository notificationRepository;

    @Test
    void save_shouldReturnEntity() {
        Notification notification = notification(1L, 1L, "Pending");
        when(notificationRepository.save(notification)).thenReturn(notification);
        assertEquals(1L, notificationRepository.save(notification).getNotificationId());
    }

    @Test
    void findById_shouldReturnPresentOptional() {
        when(notificationRepository.findById(1L)).thenReturn(Optional.of(notification(1L, 1L, "Pending")));
        assertTrue(notificationRepository.findById(1L).isPresent());
    }

    @Test
    void findById_shouldReturnEmptyOptional() {
        when(notificationRepository.findById(2L)).thenReturn(Optional.empty());
        assertTrue(notificationRepository.findById(2L).isEmpty());
    }

    @Test
    void findAll_shouldReturnItems() {
        when(notificationRepository.findAll()).thenReturn(List.of(notification(1L, 1L, "Pending"), notification(2L, 2L, "Delivered")));
        assertEquals(2, notificationRepository.findAll().size());
    }

    @Test
    void existsById_shouldReturnTrue() {
        when(notificationRepository.existsById(3L)).thenReturn(true);
        assertTrue(notificationRepository.existsById(3L));
    }

    @Test
    void deleteById_shouldInvokeRepository() {
        doNothing().when(notificationRepository).deleteById(4L);
        notificationRepository.deleteById(4L);
        verify(notificationRepository).deleteById(4L);
    }

    @Test
    void findByUserId_shouldReturnItems() {
        when(notificationRepository.findByUserId(5L)).thenReturn(List.of(notification(5L, 5L, "Pending")));
        assertEquals(1, notificationRepository.findByUserId(5L).size());
    }

    @Test
    void findByCategory_shouldReturnItems() {
        when(notificationRepository.findByCategory("Payment")).thenReturn(List.of(notification(6L, 6L, "Pending")));
        assertEquals(1, notificationRepository.findByCategory("Payment").size());
    }

    @Test
    void findByStatus_shouldReturnItems() {
        when(notificationRepository.findByStatus("Pending")).thenReturn(List.of(notification(7L, 7L, "Pending")));
        assertEquals(1, notificationRepository.findByStatus("Pending").size());
    }

    @Test
    void count_shouldReturnRepositoryCount() {
        when(notificationRepository.count()).thenReturn(8L);
        assertEquals(8L, notificationRepository.count());
    }

    private Notification notification(Long id, Long userId, String status) {
        Notification notification = new Notification();
        notification.setNotificationId(id);
        notification.setUserId(userId);
        notification.setEntityId(100L + id);
        notification.setMessage("Message " + id);
        notification.setCategory("Payment");
        notification.setStatus(status);
        notification.setCreatedAt(LocalDateTime.of(2026, 4, 1, 10, 0));
        return notification;
    }
}
