package com.connectsphere.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.connectsphere.dto.PostRequest;
import com.connectsphere.dto.PostResponse;
import com.connectsphere.service.PostService;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin(origins = "http://localhost:5173")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @PostMapping
    public PostResponse createPost(@RequestBody PostRequest request) {
        return postService.createPost(request);
    }
    @GetMapping
public List<PostResponse> getAllPosts() {
    return postService.getAllPosts();
}
@DeleteMapping("/{id}")
public ResponseEntity<String> deletePost(@PathVariable Long id) {
    postService.deletePost(id);
    return ResponseEntity.ok("Post deleted successfully!");
}
@PutMapping("/{id}")
public PostResponse updatePost(
        @PathVariable Long id,
        @RequestBody PostRequest request) {

    return postService.updatePost(id, request);
}
// PERSONALIZED FEED
@GetMapping("/feed/{userId}")
public List<PostResponse> getFeedPosts(@PathVariable Long userId) {
    return postService.getFeedPosts(userId);
}
}