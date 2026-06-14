package com.nexusplay.modules.post.service;

import com.nexusplay.common.dto.PageResponse;
import com.nexusplay.common.exception.ApiException;
import com.nexusplay.modules.follower.repository.FollowerRepository;
import com.nexusplay.modules.game.entity.Game;
import com.nexusplay.modules.game.service.GameService;
import com.nexusplay.modules.notification.entity.NotificationType;
import com.nexusplay.modules.notification.service.NotificationService;
import com.nexusplay.modules.post.dto.CommentRequest;
import com.nexusplay.modules.post.dto.CommentResponse;
import com.nexusplay.modules.post.dto.CreatePostRequest;
import com.nexusplay.modules.post.dto.PostResponse;
import com.nexusplay.modules.post.entity.ActivityType;
import com.nexusplay.modules.post.entity.Comment;
import com.nexusplay.modules.post.entity.Post;
import com.nexusplay.modules.post.entity.PostLike;
import com.nexusplay.modules.post.entity.PostType;
import com.nexusplay.modules.post.repository.CommentRepository;
import com.nexusplay.modules.post.repository.PostLikeRepository;
import com.nexusplay.modules.post.repository.PostRepository;
import com.nexusplay.modules.user.entity.User;
import com.nexusplay.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PostService {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final PostLikeRepository postLikeRepository;
    private final CommentRepository commentRepository;
    private final FollowerRepository followerRepository;
    private final GameService gameService;
    private final NotificationService notificationService;

    @Transactional
    public PostResponse createPost(String email, CreatePostRequest request) {
        if (isBlank(request.content()) && isBlank(request.imageUrl())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "O post precisa ter texto ou imagem");
        }

        User user = findUserByEmail(email);
        Game game = request.gameRawgId() != null ? gameService.getOrFetchEntity(request.gameRawgId()) : null;

        Post post = Post.builder()
                .user(user)
                .game(game)
                .type(PostType.MANUAL)
                .content(request.content())
                .imageUrl(request.imageUrl())
                .build();

        postRepository.save(post);

        return PostResponse.from(post, 0, 0, false);
    }

    @Transactional
    public void createActivityPost(User user, Game game, ActivityType activityType) {
        createActivityPost(user, game, activityType, null, null);
    }

    @Transactional
    public void createActivityPost(User user, Game game, ActivityType activityType, Short rating, String review) {
        Post post = Post.builder()
                .user(user)
                .game(game)
                .type(PostType.ACTIVITY)
                .activityType(activityType.name().toLowerCase())
                .rating(rating)
                .review(review)
                .build();

        postRepository.save(post);
    }

    @Transactional(readOnly = true)
    public PageResponse<PostResponse> getFriendsFeed(String email, int page, int size) {
        User user = findUserByEmail(email);

        List<UUID> userIds = new ArrayList<>();
        userIds.add(user.getId());
        followerRepository.findById_FollowerId(user.getId())
                .forEach(f -> userIds.add(f.getFollowing().getId()));

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Post> posts = postRepository.findByUser_IdInOrderByCreatedAtDesc(userIds, pageable);

        Page<PostResponse> mapped = posts.map(post -> toResponse(post, user));

        return PageResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public PageResponse<PostResponse> getUserPosts(String email, String username, int page, int size) {
        User currentUser = findUserByEmail(email);

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Post> posts = postRepository.findByUser_UsernameOrderByCreatedAtDesc(username, pageable);

        Page<PostResponse> mapped = posts.map(post -> toResponse(post, currentUser));

        return PageResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public PageResponse<PostResponse> search(String email, String query, int page, int size) {
        User user = findUserByEmail(email);

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Post> posts = postRepository.search(query.trim(), pageable);

        Page<PostResponse> mapped = posts.map(post -> toResponse(post, user));

        return PageResponse.from(mapped);
    }

    @Transactional
    public void like(String email, UUID postId) {
        User user = findUserByEmail(email);
        Post post = findPost(postId);

        if (!postLikeRepository.existsByPostAndUser(post, user)) {
            postLikeRepository.save(PostLike.builder().post(post).user(user).build());
            notificationService.notify(post.getUser(), user, NotificationType.NEW_LIKE, post.getId());
        }
    }

    @Transactional
    public void unlike(String email, UUID postId) {
        User user = findUserByEmail(email);
        Post post = findPost(postId);

        postLikeRepository.findByPostAndUser(post, user)
                .ifPresent(postLikeRepository::delete);
    }

    @Transactional
    public CommentResponse addComment(String email, UUID postId, CommentRequest request) {
        User user = findUserByEmail(email);
        Post post = findPost(postId);

        Comment comment = Comment.builder()
                .post(post)
                .user(user)
                .content(request.content())
                .build();

        commentRepository.save(comment);

        notificationService.notify(post.getUser(), user, NotificationType.NEW_COMMENT, post.getId());

        return CommentResponse.from(comment);
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getComments(UUID postId) {
        Post post = findPost(postId);

        return commentRepository.findByPostOrderByCreatedAtAsc(post).stream()
                .map(CommentResponse::from)
                .toList();
    }

    private PostResponse toResponse(Post post, User currentUser) {
        long likes = postLikeRepository.countByPost(post);
        long comments = commentRepository.countByPost(post);
        boolean likedByMe = postLikeRepository.existsByPostAndUser(post, currentUser);

        return PostResponse.from(post, likes, comments, likedByMe);
    }

    private Post findPost(UUID postId) {
        return postRepository.findById(postId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Post não encontrado"));
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}