package com.nexusplay.modules.user.dto;

import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(

        @Size(max = 280, message = "Bio deve ter no máximo 280 caracteres")
        String bio,

        @Size(max = 500, message = "URL do avatar deve ter no máximo 500 caracteres")
        String avatarUrl
) {
}