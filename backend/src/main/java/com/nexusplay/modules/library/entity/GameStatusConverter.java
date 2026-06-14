package com.nexusplay.modules.library.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class GameStatusConverter implements AttributeConverter<GameStatus, String> {

    @Override
    public String convertToDatabaseColumn(GameStatus status) {
        return status == null ? null : status.name().toLowerCase();
    }

    @Override
    public GameStatus convertToEntityAttribute(String dbData) {
        return dbData == null ? null : GameStatus.valueOf(dbData.toUpperCase());
    }
}