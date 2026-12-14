package com.connectsphere.dto;

import java.time.LocalDateTime;

public class PostResponse {

    private final Long id;
    private final String content;
    private final String imageUrl;
    private final LocalDateTime createdAt;

    public PostResponse(
            Long id,
            String content,
            String imageUrl,
            LocalDateTime createdAt) {

        this.id = id;
        this.content = content;
        this.imageUrl = imageUrl;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getContent() {
        return content;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}