package com.nexusplay.modules.notification.service;

import com.nexusplay.common.dto.PageResponse;
import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.notification.dto.NotificationResponse;
import com.nexusplay.modules.notification.entity.Notification;
import com.nexusplay.modules.notification.entity.NotificationType;
import com.nexusplay.modules.notification.repository.NotificationRepository;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public void notify(User recipient, User actor, NotificationType type, UUID referenceId) {
        if (recipient.getId().equals(actor.getId())) {
            return;
        }

        Notification notification = Notification.builder()
                .user(recipient)
                .actor(actor)
                .type(type)
                .referenceId(referenceId)
                .build();

        notificationRepository.save(notification);

        messagingTemplate.convertAndSendToUser(
                recipient.getEmail(),
                "/queue/notifications",
                NotificationResponse.from(notification)
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<NotificationResponse> list(String email, int page, int size) {
        User user = findUserByEmail(email);

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Notification> notifications = notificationRepository.findByUserOrderByCreatedAtDesc(user, pageable);

        return PageResponse.from(notifications.map(NotificationResponse::from));
    }

    @Transactional(readOnly = true)
    public long unreadCount(String email) {
        User user = findUserByEmail(email);

        return notificationRepository.countByUserAndReadFalse(user);
    }

    @Transactional
    public void markAllAsRead(String email) {
        User user = findUserByEmail(email);

        notificationRepository.markAllAsRead(user);
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}