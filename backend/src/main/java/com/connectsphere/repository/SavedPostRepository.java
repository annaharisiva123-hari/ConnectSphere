package com.connectsphere.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.connectsphere.entity.SavedPost;

public interface SavedPostRepository extends JpaRepository<SavedPost, Long> {

    boolean existsByUser_IdAndPost_Id(Long userId, Long postId);

    List<SavedPost> findByUser_IdOrderByCreatedAtDesc(Long userId);

    void deleteByUser_IdAndPost_Id(Long userId, Long postId);
}