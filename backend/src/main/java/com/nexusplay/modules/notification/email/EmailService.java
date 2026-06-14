package com.nexusplay.modules.notification.email;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.user.entity.User;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${app.mail.from}")
    private String fromAddress;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Async
    public void sendWelcomeEmail(User user) {
        Context context = new Context();
        context.setVariable("username", user.getUsername());
        context.setVariable("ctaUrl", frontendUrl + "/entrar");

        send(user.getEmail(), "Bem-vindo ao NexusPlay", "email/welcome", context);
    }

    @Async
    public void sendPasswordResetEmail(User user, String token, int expirationMinutes) {
        Context context = new Context();
        context.setVariable("username", user.getUsername());
        context.setVariable("resetUrl", frontendUrl + "/redefinir-senha?token=" + token);
        context.setVariable("expirationMinutes", expirationMinutes);

        send(user.getEmail(), "Redefinir sua senha — NexusPlay", "email/reset-password", context);
    }

    /**
     * Preparado para a futura integração com a Twitch (Fase 2/3): notifica um seguidor
     * quando um amigo entra ao vivo, com dados vindos do EventSub/Get Streams.
     */
    @Async
    public void sendLiveNotificationEmail(User recipient, User streamer, String gameName, long viewers, String watchUrl) {
        Context context = new Context();
        context.setVariable("friendName", streamer.getUsername());
        context.setVariable("friendInitials", initials(streamer.getUsername()));
        context.setVariable("gameName", gameName);
        context.setVariable("viewers", viewers);
        context.setVariable("watchUrl", watchUrl);
        context.setVariable("notificationSettingsUrl", frontendUrl + "/configuracoes/notificacoes");

        send(recipient.getEmail(), streamer.getUsername() + " está ao vivo agora — NexusPlay", "email/live-now", context);
    }

    private void send(String to, String subject, String template, Context context) {
        try {
            String html = templateEngine.process(template, context);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setFrom(fromAddress);
            helper.setSubject(subject);
            helper.setText(html, true);

            mailSender.send(message);
        } catch (MessagingException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Falha ao enviar e-mail: " + e.getMessage());
        }
    }

    private String initials(String name) {
        String trimmed = name.trim();
        String[] parts = trimmed.split("\\s+");

        StringBuilder initials = new StringBuilder();
        for (int i = 0; i < Math.min(2, parts.length); i++) {
            if (!parts[i].isEmpty()) {
                initials.append(Character.toUpperCase(parts[i].charAt(0)));
            }
        }

        if (initials.length() > 0) {
            return initials.toString();
        }

        return trimmed.substring(0, Math.min(2, trimmed.length())).toUpperCase();
    }
}