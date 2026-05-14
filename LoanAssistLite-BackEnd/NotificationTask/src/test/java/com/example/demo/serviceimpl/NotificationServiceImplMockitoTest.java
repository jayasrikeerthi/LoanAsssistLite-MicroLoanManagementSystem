package com.example.demo.serviceimpl;

import com.example.demo.client.IdentityUserClient;
import com.example.demo.dto.NotificationDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.Notification;
import com.example.demo.exception.InvalidNotificationDataException;
import com.example.demo.exception.NotificationNotFoundException;
import com.example.demo.repository.NotificationRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceImplMockitoTest {

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private IdentityUserClient identityUserClient;

    @InjectMocks
    private NotificationServiceImpl notificationService;

    @Test
    void createNotification_shouldSaveWhenValid() {
        when(identityUserClient.fetchUserById(1L)).thenReturn(user(1L));
        when(notificationRepository.save(any(Notification.class))).thenReturn(notification(1L, 1L, "Pending"));
        assertEquals(1L, notificationService.createNotification(dto(1L, 1L, "Pending")).getNotificationId());
    }

    @Test
    void createNotification_shouldThrowWhenDtoNull() {
        assertThrows(InvalidNotificationDataException.class, () -> notificationService.createNotification(null));
    }

    @Test
    void createNotification_shouldThrowWhenMessageNull() {
        NotificationDTO dto = dto(1L, 1L, "Pending");
        dto.setMessage(null);
        assertThrows(InvalidNotificationDataException.class, () -> notificationService.createNotification(dto));
    }

    @Test
    void createNotification_shouldThrowWhenUserIdNull() {
        NotificationDTO dto = dto(1L, null, "Pending");
        assertThrows(InvalidNotificationDataException.class, () -> notificationService.createNotification(dto));
    }

    @Test
    void getNotificationById_shouldReturnDto() {
        when(notificationRepository.findById(2L)).thenReturn(Optional.of(notification(2L, 2L, "Pending")));
        assertEquals(2L, notificationService.getNotificationById(2L).getNotificationId());
    }

    @Test
    void getNotificationById_shouldThrowWhenMissing() {
        when(notificationRepository.findById(2L)).thenReturn(Optional.empty());
        assertThrows(NotificationNotFoundException.class, () -> notificationService.getNotificationById(2L));
    }

    @Test
    void getAllNotifications_shouldReturnList() {
        when(notificationRepository.findAll()).thenReturn(List.of(notification(3L, 1L, "Pending"), notification(4L, 1L, "Delivered")));
        assertEquals(2, notificationService.getAllNotifications().size());
    }

    @Test
    void getAllNotifications_shouldReturnEmptyList() {
        when(notificationRepository.findAll()).thenReturn(List.of());
        assertEquals(0, notificationService.getAllNotifications().size());
    }

    @Test
    void updateNotification_shouldReturnUpdatedDto() {
        when(notificationRepository.findById(5L)).thenReturn(Optional.of(notification(5L, 5L, "Pending")));
        when(identityUserClient.fetchUserById(5L)).thenReturn(user(5L));
        when(notificationRepository.save(any(Notification.class))).thenReturn(notification(5L, 5L, "Delivered"));
        assertEquals("Delivered", notificationService.updateNotification(5L, dto(5L, 5L, "Delivered")).getStatus());
    }

    @Test
    void updateNotification_shouldThrowWhenMissing() {
        when(notificationRepository.findById(5L)).thenReturn(Optional.empty());
        assertThrows(NotificationNotFoundException.class, () -> notificationService.updateNotification(5L, dto(5L, 5L, "Delivered")));
    }

    @Test
    void updateNotification_shouldThrowWhenUserIdMissing() {
        when(notificationRepository.findById(5L)).thenReturn(Optional.of(notification(5L, 5L, "Pending")));
        NotificationDTO dto = dto(5L, null, "Delivered");
        assertThrows(InvalidNotificationDataException.class, () -> notificationService.updateNotification(5L, dto));
    }

    @Test
    void deleteNotification_shouldReturnMessage() {
        when(notificationRepository.existsById(6L)).thenReturn(true);
        assertEquals("Notification deleted successfully with id: 6", notificationService.deleteNotification(6L));
    }

    @Test
    void deleteNotification_shouldThrowWhenMissing() {
        when(notificationRepository.existsById(6L)).thenReturn(false);
        assertThrows(NotificationNotFoundException.class, () -> notificationService.deleteNotification(6L));
    }

    @Test
    void getNotificationsByUser_shouldReturnList() {
        when(notificationRepository.findByUserId(7L)).thenReturn(List.of(notification(7L, 7L, "Pending")));
        assertEquals(1, notificationService.getNotificationsByUser(7L).size());
    }

    @Test
    void getNotificationsByCategory_shouldReturnList() {
        when(notificationRepository.findByCategoryIgnoreCase("Payment")).thenReturn(List.of(notification(8L, 7L, "Pending")));
        assertEquals(1, notificationService.getNotificationsByCategory("Payment").size());
    }

    @Test
    void markAsDelivered_shouldReturnUpdatedDto() {
        when(notificationRepository.findById(9L)).thenReturn(Optional.of(notification(9L, 9L, "Pending")));
        when(notificationRepository.save(any(Notification.class))).thenReturn(notification(9L, 9L, "Delivered"));
        assertEquals("Delivered", notificationService.markAsDelivered(9L).getStatus());
    }

    @Test
    void markAsDelivered_shouldThrowWhenMissing() {
        when(notificationRepository.findById(9L)).thenReturn(Optional.empty());
        assertThrows(NotificationNotFoundException.class, () -> notificationService.markAsDelivered(9L));
    }

    @Test
    void bulkMarkAsRead_shouldSaveAllUpdatedNotifications() {
        Notification first = notification(10L, 1L, "Pending");
        Notification second = notification(11L, 1L, "Pending");
        when(notificationRepository.findAllById(List.of(10L, 11L))).thenReturn(List.of(first, second));
        notificationService.bulkMarkAsRead(List.of(10L, 11L));
        assertEquals("Read", first.getStatus());
        assertEquals("Read", second.getStatus());
        verify(notificationRepository).saveAll(List.of(first, second));
    }

    @Test
    void getPendingNotifications_shouldReturnList() {
        when(notificationRepository.findByStatus("Pending")).thenReturn(List.of(notification(12L, 12L, "Pending")));
        assertEquals(1, notificationService.getPendingNotifications().size());
    }

    private Notification notification(Long id, Long userId, String status) {
        Notification notification = new Notification();
        notification.setNotificationId(id);
        notification.setUserId(userId);
        notification.setEntityId(100L + id);
        notification.setMessage("Reminder " + id);
        notification.setCategory("Payment");
        notification.setStatus(status);
        notification.setCreatedAt(LocalDateTime.of(2026, 4, 1, 9, 0));
        return notification;
    }

    private NotificationDTO dto(Long id, Long userId, String status) {
        NotificationDTO dto = new NotificationDTO();
        dto.setNotificationId(id);
        dto.setUserId(userId);
        dto.setEntityId(100L + (id == null ? 0 : id));
        dto.setMessage("Reminder " + id);
        dto.setCategory("Payment");
        dto.setStatus(status);
        dto.setCreatedAt(LocalDateTime.of(2026, 4, 1, 9, 0));
        return dto;
    }

    private UserDTO user(Long id) {
        UserDTO user = new UserDTO();
        user.setUserId(id);
        user.setName("User " + id);
        return user;
    }
}
