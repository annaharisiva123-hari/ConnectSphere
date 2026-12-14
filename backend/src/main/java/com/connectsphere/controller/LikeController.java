package com.connectsphere.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.connectsphere.service.LikeService;

@RestController
@RequestMapping("/api/likes")
@CrossOrigin(origins = "http://localhost:5173")
public class LikeController {

    private final LikeService likeService;

    public LikeController(LikeService likeService) {
        this.likeService = likeService;
    }

    @PostMapping("/{postId}/{userId}")
    public String likePost(
            @PathVariable Long postId,
            @PathVariable Long userId) {
        return likeService.likePost(postId, userId);
    }

    @DeleteMapping("/{postId}/{userId}")
    public String unlikePost(
            @PathVariable Long postId,
            @PathVariable Long userId) {
        return likeService.unlikePost(postId, userId);
    }

    @GetMapping("/count/{postId}")
    public long countLikes(@PathVariable Long postId) {
        return likeService.countLikes(postId);
    }
}