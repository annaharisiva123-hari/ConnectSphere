package com.connectsphere.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.connectsphere.dto.CommentRequest;
import com.connectsphere.dto.CommentResponse;
import com.connectsphere.entity.Comment;
import com.connectsphere.entity.Post;
import com.connectsphere.entity.User;
import com.connectsphere.repository.CommentRepository;
import com.connectsphere.repository.PostRepository;
import com.connectsphere.repository.UserRepository;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public CommentService(
            CommentRepository commentRepository,
            PostRepository postRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.commentRepository = commentRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // Add comment
    public CommentResponse addComment(CommentRequest request) {

        Long postId = request.getPostId();
        Long userId = request.getUserId();

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found!"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found!"));

        Comment comment = new Comment();
        comment.setContent(request.getContent());
        comment.setPost(post);
        comment.setUser(user);

        Comment savedComment = commentRepository.save(comment);

        // Create notification for post owner
        if (!post.getUser().getId().equals(userId)) {
            notificationService.createNotification(
                    post.getUser().getId(),
                    "Someone commented on your post.",
                    "COMMENT"
            );
        }

        return convertToResponse(savedComment);
    }

    // Get comments
    public List<CommentResponse> getComments(Long postId) {

        List<Comment> comments = commentRepository.findByPostId(postId);

        return comments.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    // Delete comment
    public void deleteComment(Long commentId) {

        if (!commentRepository.existsById(commentId)) {
            throw new RuntimeException("Comment not found!");
        }

        commentRepository.deleteById(commentId);
    }

    // Convert Comment entity into CommentResponse DTO
    private CommentResponse convertToResponse(Comment comment) {

        return new CommentResponse(
                comment.getId(),
                comment.getContent(),
                comment.getUser().getId(),
                comment.getUser().getUsername(),
                comment.getCreatedAt()
        );
    }
}