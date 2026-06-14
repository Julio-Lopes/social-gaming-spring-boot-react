package com.nexusplay.modules.follower.repository;

import com.nexusplay.modules.follower.entity.Follower;
import com.nexusplay.modules.follower.entity.FollowerId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface FollowerRepository extends JpaRepository<Follower, FollowerId> {

    List<Follower> findById_FollowerId(UUID followerId);

    List<Follower> findById_FollowingId(UUID followingId);

    long countById_FollowerId(UUID followerId);

    long countById_FollowingId(UUID followingId);
}