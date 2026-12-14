package com.connectsphere.repository;

import java.util.List;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.connectsphere.entity.Post;

public interface PostRepository extends JpaRepository<Post, Long> {

    @Query("""
        SELECT p FROM Post p
        WHERE p.user.id = :userId
        OR p.user.id IN (
            SELECT f.following.id
            FROM Follow f
            WHERE f.follower.id = :userId
        )
        ORDER BY p.createdAt DESC
    """)
    List<Post> findFeedPosts(@Param("userId") Long userId);
}