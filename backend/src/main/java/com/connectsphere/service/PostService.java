package com.connectsphere.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.connectsphere.dto.PostRequest;
import com.connectsphere.dto.PostResponse;
import com.connectsphere.entity.Post;
import com.connectsphere.entity.User;
import com.connectsphere.repository.CommentRepository;
import com.connectsphere.repository.LikeRepository;
import com.connectsphere.repository.PostRepository;
import com.connectsphere.repository.UserRepository;

@Service
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final LikeRepository likeRepository;
    private final CommentRepository commentRepository;

    public PostService(PostRepository postRepository,
                       UserRepository userRepository,
                       LikeRepository likeRepository,
                       CommentRepository commentRepository) {

        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.likeRepository = likeRepository;
        this.commentRepository = commentRepository;
    }

    // CREATE POST
    public PostResponse createPost(PostRequest request) {

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found!"));

        Post post = new Post();

        post.setContent(request.getContent());
        post.setImageUrl(request.getImageUrl());
        post.setCreatedAt(LocalDateTime.now());
        post.setUser(user);

        Post savedPost = postRepository.save(post);

        return new PostResponse(
                savedPost.getId(),
                savedPost.getContent(),
                savedPost.getImageUrl(),
                savedPost.getCreatedAt()
        );
    }

    // GET ALL POSTS
    public List<PostResponse> getAllPosts() {

        return postRepository.findAll()
                .stream()
                .map(post -> new PostResponse(
                        post.getId(),
                        post.getContent(),
                        post.getImageUrl(),
                        post.getCreatedAt()
                ))
                .toList();
    }

    // PERSONALIZED FEED
    public List<PostResponse> getFeedPosts(Long userId) {

        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found!"));

        return postRepository.findFeedPosts(userId)
                .stream()
                .map(post -> new PostResponse(
                        post.getId(),
                        post.getContent(),
                        post.getImageUrl(),
                        post.getCreatedAt()
                ))
                .toList();
    }

    // DELETE POST
    @Transactional
    public void deletePost(Long id) {

        if (!postRepository.existsById(id)) {
            throw new RuntimeException("Post not found!");
        }

        commentRepository.deleteAllByPost_Id(id);
        likeRepository.deleteAllByPost_Id(id);
        postRepository.deleteById(id);
    }

    // UPDATE POST
    public PostResponse updatePost(Long id, PostRequest request) {

        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post not found!"));

        post.setContent(request.getContent());

        // Preserve existing image if no new image URL is provided
        if (request.getImageUrl() != null) {
            post.setImageUrl(request.getImageUrl());
        }

        Post updatedPost = postRepository.save(post);

        return new PostResponse(
                updatedPost.getId(),
                updatedPost.getContent(),
                updatedPost.getImageUrl(),
                updatedPost.getCreatedAt()
        );
    }
}