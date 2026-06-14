package com.nexusplay.modules.community.dto;

import com.nexusplay.modules.community.entity.Community;

import java.util.UUID;

public record CommunityResponse(
        UUID id,
        String name,
        String slug,
        String description,
        String tag,
        long membersCount,
        boolean joined
) {
    public static CommunityResponse from(Community community, long membersCount, boolean joined) {
        return new CommunityResponse(
                community.getId(),
                community.getName(),
                community.getSlug(),
                community.getDescription(),
                community.getTag(),
                membersCount,
                joined
        );
    }
}