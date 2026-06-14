package com.nexusplay.modules.library.dto;

import com.nexusplay.modules.library.entity.GameStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record UpsertUserGameRequest(

        @NotNull(message = "Status é obrigatório")
        GameStatus status,

        Boolean favorite,

        @Min(value = 1, message = "Nota deve ser entre 1 e 10")
        @Max(value = 10, message = "Nota deve ser entre 1 e 10")
        Short rating,

        @Size(max = 5000, message = "Review deve ter no máximo 5000 caracteres")
        String review,

        LocalDate completedAt
) {
}