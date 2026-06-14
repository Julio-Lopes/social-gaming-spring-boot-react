package com.nexusplay.modules.user.repository;

import com.nexusplay.modules.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    Optional<User> findByTwitchId(String twitchId);

    List<User> findByUsernameContainingIgnoreCaseOrderByUsernameAsc(String query, org.springframework.data.domain.Pageable pageable);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);
}