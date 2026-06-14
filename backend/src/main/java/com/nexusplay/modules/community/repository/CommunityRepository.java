package com.nexusplay.modules.community.repository;

import com.nexusplay.modules.community.entity.Community;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CommunityRepository extends JpaRepository<Community, java.util.UUID> {

    Optional<Community> findBySlug(String slug);
}