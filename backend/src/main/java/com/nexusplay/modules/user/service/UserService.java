package com.nexusplay.modules.user.service;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.user.dto.PublicProfileResponse;
import com.nexusplay.modules.user.dto.UpdateProfileRequest;
import com.nexusplay.modules.user.dto.UserProfileResponse;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<PublicProfileResponse> search(String query) {
        return userRepository
                .findByUsernameContainingIgnoreCaseOrderByUsernameAsc(query.trim(), PageRequest.of(0, 10))
                .stream()
                .map(PublicProfileResponse::from)
                .toList();
    }

    public UserProfileResponse getCurrentUser(String email) {
        return UserProfileResponse.from(findByEmail(email));
    }

    public PublicProfileResponse getPublicProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));

        return PublicProfileResponse.from(user);
    }

    @Transactional
    public UserProfileResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = findByEmail(email);

        if (request.bio() != null) {
            user.setBio(request.bio());
        }

        if (request.avatarUrl() != null) {
            user.setAvatarUrl(request.avatarUrl());
        }

        userRepository.save(user);

        return UserProfileResponse.from(user);
    }

    private User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}