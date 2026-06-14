package com.nexusplay.modules.community.repository;

import com.nexusplay.modules.community.entity.CommunityMember;
import com.nexusplay.modules.community.entity.CommunityMemberId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CommunityMemberRepository extends JpaRepository<CommunityMember, CommunityMemberId> {

    long countById_CommunityId(UUID communityId);

    List<CommunityMember> findById_UserId(UUID userId);

    boolean existsById_CommunityIdAndId_UserId(UUID communityId, UUID userId);
}