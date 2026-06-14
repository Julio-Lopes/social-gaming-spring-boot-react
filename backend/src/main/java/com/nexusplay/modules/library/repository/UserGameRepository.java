package com.nexusplay.modules.library.repository;

import com.nexusplay.modules.game.entity.Game;
import com.nexusplay.modules.library.entity.GameStatus;
import com.nexusplay.modules.library.entity.UserGame;
import com.nexusplay.modules.user.entity.User;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserGameRepository extends JpaRepository<UserGame, UUID> {

    Optional<UserGame> findByUserAndGame(User user, Game game);

    List<UserGame> findByUser(User user);

    List<UserGame> findByUserAndStatus(User user, GameStatus status);

    @Query("""
            SELECT ug.user, COUNT(ug)
            FROM UserGame ug
            WHERE ug.status = com.nexusplay.modules.library.entity.GameStatus.ZERADO
            GROUP BY ug.user
            ORDER BY COUNT(ug) DESC
            """)
    List<Object[]> findTopByCompletedCount(Pageable pageable);

    @Query("SELECT AVG(ug.rating) FROM UserGame ug WHERE ug.user = :user AND ug.rating IS NOT NULL")
    Double findAverageRatingByUser(@Param("user") User user);
}