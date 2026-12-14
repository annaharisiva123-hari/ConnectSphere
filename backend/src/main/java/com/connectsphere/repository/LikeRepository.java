package com.connectsphere.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.connectsphere.entity.Like;

public interface LikeRepository extends JpaRepository<Like, Long> {

    Optional<Like> findByPostIdAndUserId(Long postId, Long userId);

    void deleteAllByPost_Id(Long postId);

    long countByPostId(Long postId);
}