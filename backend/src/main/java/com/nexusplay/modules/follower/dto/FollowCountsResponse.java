package com.nexusplay.modules.follower.dto;

public record FollowCountsResponse(
        long followers,
        long following
) {
}