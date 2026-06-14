package com.nexusplay.modules.follower.service;

import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.follower.dto.FollowCountsResponse;
import com.nexusplay.modules.follower.dto.FollowUserResponse;
import com.nexusplay.modules.follower.entity.Follower;
import com.nexusplay.modules.follower.entity.FollowerId;
import com.nexusplay.modules.follower.repository.FollowerRepository;
import com.nexusplay.modules.notification.entity.NotificationType;
import com.nexusplay.modules.notification.service.NotificationService;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FollowerService {

    private final UserRepository userRepository;
    private final FollowerRepository followerRepository;
    private final NotificationService notificationService;

    @Transactional
    public void follow(String followerEmail, String targetUsername) {
        User follower = findUserByEmail(followerEmail);
        User following = findUserByUsername(targetUsername);

        if (follower.getId().equals(following.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Você não pode seguir a si mesmo");
        }

        FollowerId id = new FollowerId(follower.getId(), following.getId());

        if (followerRepository.existsById(id)) {
            return;
        }

        followerRepository.save(Follower.of(follower, following));
        notificationService.notify(following, follower, NotificationType.NEW_FOLLOWER, follower.getId());
    }

    @Transactional
    public void unfollow(String followerEmail, String targetUsername) {
        User follower = findUserByEmail(followerEmail);
        User following = findUserByUsername(targetUsername);

        followerRepository.deleteById(new FollowerId(follower.getId(), following.getId()));
    }

    @Transactional(readOnly = true)
    public List<FollowUserResponse> getFollowers(String username) {
        User user = findUserByUsername(username);

        return followerRepository.findById_FollowingId(user.getId()).stream()
                .map(f -> FollowUserResponse.from(f.getFollower()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FollowUserResponse> getFollowing(String username) {
        User user = findUserByUsername(username);

        return followerRepository.findById_FollowerId(user.getId()).stream()
                .map(f -> FollowUserResponse.from(f.getFollowing()))
                .toList();
    }

    @Transactional(readOnly = true)
    public FollowCountsResponse getCounts(String username) {
        User user = findUserByUsername(username);

        long followers = followerRepository.countById_FollowingId(user.getId());
        long following = followerRepository.countById_FollowerId(user.getId());

        return new FollowCountsResponse(followers, following);
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    private User findUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }
}