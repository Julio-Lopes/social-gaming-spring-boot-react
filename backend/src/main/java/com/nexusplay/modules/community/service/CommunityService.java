package com.nexusplay.modules.community.service;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.community.dto.CommunityResponse;
import com.nexusplay.modules.community.entity.Community;
import com.nexusplay.modules.community.entity.CommunityMember;
import com.nexusplay.modules.community.entity.CommunityMemberId;
import com.nexusplay.modules.community.repository.CommunityMemberRepository;
import com.nexusplay.modules.community.repository.CommunityRepository;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CommunityService {

    private final UserRepository userRepository;
    private final CommunityRepository communityRepository;
    private final CommunityMemberRepository communityMemberRepository;

    @Transactional(readOnly = true)
    public List<CommunityResponse> list(String email) {
        User user = findUserByEmail(email);

        return communityRepository.findAll().stream()
                .map(community -> toResponse(community, user))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CommunityResponse> listMine(String email) {
        User user = findUserByEmail(email);

        return communityMemberRepository.findById_UserId(user.getId()).stream()
                .map(member -> toResponse(member.getCommunity(), user))
                .toList();
    }

    @Transactional(readOnly = true)
    public CommunityResponse get(String email, String slug) {
        User user = findUserByEmail(email);
        Community community = findBySlug(slug);

        return toResponse(community, user);
    }

    @Transactional
    public void join(String email, String slug) {
        User user = findUserByEmail(email);
        Community community = findBySlug(slug);

        CommunityMemberId id = new CommunityMemberId(community.getId(), user.getId());

        if (communityMemberRepository.existsById(id)) {
            return;
        }

        communityMemberRepository.save(CommunityMember.of(community, user));
    }

    @Transactional
    public void leave(String email, String slug) {
        User user = findUserByEmail(email);
        Community community = findBySlug(slug);

        communityMemberRepository.deleteById(new CommunityMemberId(community.getId(), user.getId()));
    }

    @Transactional(readOnly = true)
    public boolean isMember(String email, String slug) {
        User user = findUserByEmail(email);
        Community community = findBySlug(slug);

        return communityMemberRepository.existsById_CommunityIdAndId_UserId(community.getId(), user.getId());
    }

    Community findBySlug(String slug) {
        return communityRepository.findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Comunidade não encontrada"));
    }

    private CommunityResponse toResponse(Community community, User user) {
        long membersCount = communityMemberRepository.countById_CommunityId(community.getId());
        boolean joined = communityMemberRepository.existsById_CommunityIdAndId_UserId(community.getId(), user.getId());

        return CommunityResponse.from(community, membersCount, joined);
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}