package com.nexusplay.modules.post.repository;

import com.nexusplay.modules.post.entity.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.UUID;

public interface PostRepository extends JpaRepository<Post, UUID> {

    Page<Post> findByUser_IdInOrderByCreatedAtDesc(Collection<UUID> userIds, Pageable pageable);

    Page<Post> findByUser_UsernameOrderByCreatedAtDesc(String username, Pageable pageable);

    @Query("""
            SELECT p FROM Post p
            LEFT JOIN p.game g
            LEFT JOIN p.user u
            WHERE lower(p.content) LIKE lower(concat('%', :query, '%'))
               OR lower(g.title) LIKE lower(concat('%', :query, '%'))
               OR lower(u.username) LIKE lower(concat('%', :query, '%'))
            ORDER BY p.createdAt DESC
            """)
    Page<Post> search(@Param("query") String query, Pageable pageable);
}