package com.nexusplay.modules.post.dto;

import jakarta.validation.constraints.Size;

public record CreatePostRequest(

        @Size(max = 2000, message = "Texto deve ter no máximo 2000 caracteres")
        String content,

        @Size(max = 500, message = "URL da imagem deve ter no máximo 500 caracteres")
        String imageUrl,

        Long gameRawgId
) {
}