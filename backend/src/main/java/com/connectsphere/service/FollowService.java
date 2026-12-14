package com.connectsphere.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.connectsphere.entity.Follow;
import com.connectsphere.entity.User;
import com.connectsphere.repository.FollowRepository;
import com.connectsphere.repository.UserRepository;

@Service
public class FollowService {

    private final FollowRepository followRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public FollowService(
            FollowRepository followRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.followRepository = followRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    public String followUser(Long followerId, Long followingId) {

        if (followerId.equals(followingId)) {
            throw new RuntimeException("You cannot follow yourself!");
        }

        if (followRepository.existsByFollowerIdAndFollowingId(
                followerId, followingId)) {

            throw new RuntimeException("Already following this user!");
        }

        User follower = userRepository.findById(followerId)
                .orElseThrow(() ->
                        new RuntimeException("Follower not found!"));

        User following = userRepository.findById(followingId)
                .orElseThrow(() ->
                        new RuntimeException("User to follow not found!"));

        Follow follow = new Follow();

        follow.setFollower(follower);
        follow.setFollowing(following);

        followRepository.save(follow);

        notificationService.createNotification(
                followingId,
                "Someone started following you.",
                "FOLLOW"
        );

        return "User followed successfully!";
    }

    @Transactional
    public String unfollowUser(Long followerId, Long followingId) {

        if (!followRepository.existsByFollowerIdAndFollowingId(
                followerId, followingId)) {

            throw new RuntimeException("You are not following this user!");
        }

        followRepository.deleteByFollowerIdAndFollowingId(
                followerId, followingId);

        return "User unfollowed successfully!";
    }

    public long getFollowersCount(Long userId) {
        return followRepository.countByFollowingId(userId);
    }

    public long getFollowingCount(Long userId) {
        return followRepository.countByFollowerId(userId);
    }

    public boolean isFollowing(Long followerId, Long followingId) {
        return followRepository.existsByFollowerIdAndFollowingId(
                followerId, followingId);
    }
}