package com.connectsphere.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.connectsphere.entity.Post;
import com.connectsphere.entity.SavedPost;
import com.connectsphere.entity.User;
import com.connectsphere.repository.PostRepository;
import com.connectsphere.repository.SavedPostRepository;
import com.connectsphere.repository.UserRepository;

@RestController
@RequestMapping("/api/saved-posts")
@CrossOrigin(origins = "http://localhost:5173")
public class SavedPostController {

    private final SavedPostRepository savedPostRepository;
    private final UserRepository userRepository;
    private final PostRepository postRepository;

    public SavedPostController(
            SavedPostRepository savedPostRepository,
            UserRepository userRepository,
            PostRepository postRepository) {

        this.savedPostRepository = savedPostRepository;
        this.userRepository = userRepository;
        this.postRepository = postRepository;
    }

    // SAVE POST
    @PostMapping("/{userId}/{postId}")
    public ResponseEntity<?> savePost(
            @PathVariable Long userId,
            @PathVariable Long postId) {

        if (savedPostRepository.existsByUser_IdAndPost_Id(userId, postId)) {
            return ResponseEntity.ok("Post already saved");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found"));

        SavedPost savedPost = new SavedPost();

        savedPost.setUser(user);
        savedPost.setPost(post);

        savedPostRepository.save(savedPost);

        return ResponseEntity.ok("Post saved successfully");
    }

    // UNSAVE POST
    @Transactional
    @DeleteMapping("/{userId}/{postId}")
    public ResponseEntity<?> unsavePost(
            @PathVariable Long userId,
            @PathVariable Long postId) {

        if (!savedPostRepository.existsByUser_IdAndPost_Id(userId, postId)) {
            return ResponseEntity.notFound().build();
        }

        savedPostRepository.deleteByUser_IdAndPost_Id(userId, postId);

        return ResponseEntity.ok("Post removed from saved posts");
    }

    // GET SAVED POSTS
    @GetMapping("/{userId}")
    public List<Map<String, Object>> getSavedPosts(
            @PathVariable Long userId) {

        return savedPostRepository
                .findByUser_IdOrderByCreatedAtDesc(userId)
                .stream()
                .map(saved -> {

                    Post post = saved.getPost();

                    Map<String, Object> result = new HashMap<>();

                    result.put("savedId", saved.getId());
                    result.put("id", post.getId());
                    result.put("content", post.getContent());
                    result.put("imageUrl", post.getImageUrl());
                    result.put("createdAt", post.getCreatedAt());

                    return result;
                })
                .toList();
    }
}