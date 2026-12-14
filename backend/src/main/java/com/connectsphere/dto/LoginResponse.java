package com.connectsphere.dto;

public class LoginResponse {

  private final Long id;
private final String username;
private final String email;
private final String message;

    public LoginResponse(Long id, String username, String email, String message) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.message = message;
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getMessage() {
        return message;
    }
}