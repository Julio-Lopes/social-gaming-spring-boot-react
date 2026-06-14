package com.nexusplay.modules.upload.controller;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.upload.UploadProperties;
import com.nexusplay.modules.upload.dto.UploadResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/uploads")
@RequiredArgsConstructor
public class UploadController {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/png", "image/jpeg", "image/webp", "image/gif"
    );

    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024;

    private final UploadProperties uploadProperties;

    @PostMapping
    public ResponseEntity<UploadResponse> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Arquivo vazio");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Arquivo maior que 5MB");
        }

        String extension = extensionFor(file.getContentType());

        String filename = UUID.randomUUID() + extension;

        Path uploadDir = Path.of(uploadProperties.getDir()).toAbsolutePath().normalize();
        Files.createDirectories(uploadDir);

        file.transferTo(uploadDir.resolve(filename));

        String url = "/uploads/" + filename;

        return ResponseEntity.status(HttpStatus.CREATED).body(new UploadResponse(url));
    }

    private String extensionFor(String contentType) {
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Tipo de arquivo não permitido. Use PNG, JPEG, WEBP ou GIF");
        }

        return switch (contentType) {
            case "image/png" -> ".png";
            case "image/jpeg" -> ".jpg";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            default -> "";
        };
    }
}