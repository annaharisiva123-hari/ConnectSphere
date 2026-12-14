package com.connectsphere.dto;

import java.time.LocalDateTime;

public class CommentResponse {

    private final Long id;
    private final String content;
    private final Long userId;
    private final String username;
    private final LocalDateTime createdAt;

    public CommentResponse(Long id, String content, Long userId,
                           String username, LocalDateTime createdAt) {
        this.id = id;
        this.content = content;
        this.userId = userId;
        this.username = username;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public String getContent() { return content; }
    public Long getUserId() { return userId; }
    public String getUsername() { return username; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}