package com.connectsphere.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.connectsphere.service.FollowService;

@RestController
@RequestMapping("/api/follows")
@CrossOrigin(origins = "http://localhost:5173")
public class FollowController {

    private final FollowService followService;

    public FollowController(FollowService followService) {
        this.followService = followService;
    }

    @PostMapping("/{followerId}/{followingId}")
    public String followUser(
            @PathVariable Long followerId,
            @PathVariable Long followingId) {

        return followService.followUser(followerId, followingId);
    }

    @DeleteMapping("/{followerId}/{followingId}")
    public String unfollowUser(
            @PathVariable Long followerId,
            @PathVariable Long followingId) {

        return followService.unfollowUser(followerId, followingId);
    }

    @GetMapping("/followers/{userId}")
    public long getFollowersCount(@PathVariable Long userId) {
        return followService.getFollowersCount(userId);
    }

    @GetMapping("/following/{userId}")
    public long getFollowingCount(@PathVariable Long userId) {
        return followService.getFollowingCount(userId);
    }

    @GetMapping("/is-following/{followerId}/{followingId}")
    public boolean isFollowing(
            @PathVariable Long followerId,
            @PathVariable Long followingId) {

        return followService.isFollowing(followerId, followingId);
    }
}