package com.example.demo.serviceimpl;

import com.example.demo.audit.AuditableAction;
import com.example.demo.client.IdentityUserClient;
import com.example.demo.dto.NotificationDTO;
import com.example.demo.entity.Notification;
import com.example.demo.exception.NotificationNotFoundException;
import com.example.demo.exception.InvalidNotificationDataException;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class NotificationServiceImpl implements NotificationService {

    private static final Set<String> ALLOWED_CATEGORIES = Set.of("APPLICATION", "PAYMENT", "COLLECTION");

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private IdentityUserClient identityUserClient;

    // --- Conversion Helpers ---
    private NotificationDTO mapToDto(Notification notification) {
        NotificationDTO dto = new NotificationDTO();
        dto.setNotificationId(notification.getNotificationId());
        dto.setUserId(notification.getUserId());
        dto.setEntityId(notification.getEntityId());
        dto.setMessage(notification.getMessage());
        dto.setCategory(notification.getCategory());
        dto.setStatus(notification.getStatus());
        dto.setCreatedAt(notification.getCreatedAt());
        return dto;
    }

    private Notification mapToEntity(NotificationDTO dto) {
        Notification notification = new Notification();
        notification.setNotificationId(dto.getNotificationId());
        notification.setUserId(dto.getUserId());
        notification.setEntityId(dto.getEntityId());
        notification.setMessage(dto.getMessage());
        notification.setCategory(normalizeCategory(dto.getCategory()));
        notification.setStatus(dto.getStatus());
        notification.setCreatedAt(dto.getCreatedAt());
        return notification;
    }

    private String normalizeCategory(String category) {
        String normalized = category == null ? "APPLICATION" : category.trim().toUpperCase();
        if (!ALLOWED_CATEGORIES.contains(normalized)) {
            throw new InvalidNotificationDataException("Category must be one of: Application, Payment, Collection");
        }
        return normalized;
    }

    // --- CRUD Operations ---
    @Override
    @AuditableAction(action = "CREATE", resource = "NOTIFICATION")
    public NotificationDTO createNotification(NotificationDTO dto) {
        if (dto == null || dto.getMessage() == null || dto.getUserId() == null) {
            throw new InvalidNotificationDataException("Message and UserId cannot be null");
        }
        identityUserClient.fetchUserById(dto.getUserId());
        Notification notification = mapToEntity(dto);
        Notification saved = notificationRepository.save(notification);
        return mapToDto(saved);
    }

    @Override
    public NotificationDTO getNotificationById(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new NotificationNotFoundException("Notification not found with id: " + id));
        return mapToDto(notification);
    }

    @Override
    public List<NotificationDTO> getAllNotifications() {
        return notificationRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @AuditableAction(action = "UPDATE", resource = "NOTIFICATION")
    public NotificationDTO updateNotification(Long id, NotificationDTO dto) {
        Notification existing = notificationRepository.findById(id)
                .orElseThrow(() -> new NotificationNotFoundException("Notification not found with id: " + id));

        if (dto.getUserId() == null) {
            throw new InvalidNotificationDataException("UserId cannot be null");
        }
        identityUserClient.fetchUserById(dto.getUserId());

        existing.setMessage(dto.getMessage());
        existing.setCategory(normalizeCategory(dto.getCategory()));
        existing.setStatus(dto.getStatus());
        existing.setEntityId(dto.getEntityId());
        existing.setUserId(dto.getUserId());
        existing.setCreatedAt(dto.getCreatedAt());

        Notification saved = notificationRepository.save(existing);
        return mapToDto(saved);
    }

    @Override
    @AuditableAction(action = "DELETE", resource = "NOTIFICATION")
    public String deleteNotification(Long id) {
        if (!notificationRepository.existsById(id)) {
            throw new NotificationNotFoundException("Notification not found with id: " + id);
        }
        notificationRepository.deleteById(id);
        return "Notification deleted successfully with id: " + id;
    }

    // --- Domain-specific Operations ---
    @Override
    public List<NotificationDTO> getNotificationsByUser(Long userId) {
        return notificationRepository.findByUserId(userId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<NotificationDTO> getNotificationsByCategory(String category) {
        return notificationRepository.findByCategoryIgnoreCase(category)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public NotificationDTO markAsDelivered(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new NotificationNotFoundException("Notification not found with id: " + id));
        notification.setStatus("Delivered");
        Notification saved = notificationRepository.save(notification);
        return mapToDto(saved);
    }

    @Override
    public void bulkMarkAsRead(List<Long> ids) {
        List<Notification> notifications = notificationRepository.findAllById(ids);
        notifications.forEach(n -> n.setStatus("Read"));
        notificationRepository.saveAll(notifications);
    }

    @Override
    public List<NotificationDTO> getPendingNotifications() {
        return notificationRepository.findByStatus("Pending")
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }
}
