package com.nexusplay.modules.post.repository;

import com.nexusplay.modules.post.entity.Post;
import com.nexusplay.modules.post.entity.PostLike;
import com.nexusplay.modules.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PostLikeRepository extends JpaRepository<PostLike, UUID> {

    boolean existsByPostAndUser(Post post, User user);

    Optional<PostLike> findByPostAndUser(Post post, User user);

    long countByPost(Post post);
}