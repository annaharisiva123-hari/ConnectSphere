package com.connectsphere.service;

import org.springframework.stereotype.Service;

import com.connectsphere.entity.Like;
import com.connectsphere.entity.Post;
import com.connectsphere.entity.User;
import com.connectsphere.repository.LikeRepository;
import com.connectsphere.repository.PostRepository;
import com.connectsphere.repository.UserRepository;

@Service
public class LikeService {

    private final LikeRepository likeRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public LikeService(LikeRepository likeRepository,
                       PostRepository postRepository,
                       UserRepository userRepository,
                       NotificationService notificationService) {
        this.likeRepository = likeRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    public String likePost(Long postId, Long userId) {

        if (likeRepository.findByPostIdAndUserId(postId, userId).isPresent()) {
            throw new RuntimeException("Post already liked!");
        }

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found!"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found!"));

        Like like = new Like();
        like.setPost(post);
        like.setUser(user);

        likeRepository.save(like);

        // Notify the post owner, but not when liking your own post
        if (!post.getUser().getId().equals(userId)) {
            notificationService.createNotification(
                    post.getUser().getId(),
                    "Someone liked your post.",
                    "LIKE"
            );
        }

        return "Post liked successfully!";
    }

    public String unlikePost(Long postId, Long userId) {

        Like like = likeRepository.findByPostIdAndUserId(postId, userId)
                .orElseThrow(() -> new RuntimeException("Like not found!"));

        likeRepository.delete(like);

        return "Post unliked successfully!";
    }

    public long countLikes(Long postId) {
        return likeRepository.countByPostId(postId);
    }
}