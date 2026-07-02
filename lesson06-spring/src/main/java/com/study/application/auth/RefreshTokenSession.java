package com.study.application.auth;

import java.io.Serializable;

public class RefreshTokenSession implements Serializable {
    private Long userId;
    private String username;
    private String role;
    private Long readerId;
    private String displayName;

    public RefreshTokenSession() {}

    public RefreshTokenSession(Long userId, String username, String role, Long readerId, String displayName) {
        this.userId = userId;
        this.username = username;
        this.role = role;
        this.readerId = readerId;
        this.displayName = displayName;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Long getReaderId() {
        return readerId;
    }

    public void setReaderId(Long readerId) {
        this.readerId = readerId;
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }
}
