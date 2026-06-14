package com.nexusplay.modules.post.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class PostTypeConverter implements AttributeConverter<PostType, String> {

    @Override
    public String convertToDatabaseColumn(PostType type) {
        return type == null ? null : type.name().toLowerCase();
    }

    @Override
    public PostType convertToEntityAttribute(String dbData) {
        return dbData == null ? null : PostType.valueOf(dbData.toUpperCase());
    }
}