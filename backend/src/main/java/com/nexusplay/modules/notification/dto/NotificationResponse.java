package com.nexusplay.modules.notification.dto;

import com.nexusplay.modules.notification.entity.Notification;
import com.nexusplay.modules.notification.entity.NotificationType;
import com.nexusplay.modules.post.dto.AuthorResponse;

import java.time.OffsetDateTime;
import java.util.UUID;

public record NotificationResponse(
        UUID id,
        NotificationType type,
        AuthorResponse actor,
        UUID referenceId,
        boolean read,
        OffsetDateTime createdAt
) {
    public static NotificationResponse from(Notification notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getType(),
                notification.getActor() != null ? AuthorResponse.from(notification.getActor()) : null,
                notification.getReferenceId(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}