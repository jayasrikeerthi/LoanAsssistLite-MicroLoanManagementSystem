package com.example.demo.service;

import com.example.demo.dto.NotificationDTO;
import java.util.List;

public interface NotificationService {
    NotificationDTO createNotification(NotificationDTO dto);
    NotificationDTO getNotificationById(Long id);
    List<NotificationDTO> getAllNotifications();
    NotificationDTO updateNotification(Long id, NotificationDTO dto);
    String deleteNotification(Long id);

    // Domain-specific operations
    List<NotificationDTO> getNotificationsByUser(Long userId);
    List<NotificationDTO> getNotificationsByCategory(String category);
    NotificationDTO markAsDelivered(Long id);
    void bulkMarkAsRead(List<Long> ids);
    List<NotificationDTO> getPendingNotifications();
}
