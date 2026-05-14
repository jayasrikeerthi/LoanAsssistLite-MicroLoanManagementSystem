package com.example.demo.service;

import com.example.demo.client.IdentityUserClient;
import com.example.demo.dto.NotificationDTO;
import com.example.demo.dto.UserDTO;
import com.example.demo.entity.Notification;
import com.example.demo.exception.InvalidNotificationDataException;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.serviceimpl.NotificationServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceImplTest {

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private IdentityUserClient identityUserClient;

    @InjectMocks
    private NotificationServiceImpl notificationService;

    @Test
    void createNotification_shouldThrowException_whenUserIdMissing() {
        NotificationDTO dto = new NotificationDTO();
        dto.setMessage("Payment due reminder");

        assertThrows(InvalidNotificationDataException.class, () -> notificationService.createNotification(dto));
    }

    @Test
    void createNotification_shouldSave_whenUserExists() {
        NotificationDTO dto = new NotificationDTO();
        dto.setUserId(5L);
        dto.setMessage("EMI due tomorrow");

        UserDTO user = new UserDTO();
        user.setUserId(5L);

        Notification savedEntity = new Notification();
        savedEntity.setNotificationId(1L);
        savedEntity.setUserId(5L);
        savedEntity.setMessage("EMI due tomorrow");

        when(identityUserClient.fetchUserById(5L)).thenReturn(user);
        when(notificationRepository.save(org.mockito.ArgumentMatchers.any(Notification.class))).thenReturn(savedEntity);

        NotificationDTO result = notificationService.createNotification(dto);
        assertEquals(1L, result.getNotificationId());
        assertEquals(5L, result.getUserId());
    }
}
