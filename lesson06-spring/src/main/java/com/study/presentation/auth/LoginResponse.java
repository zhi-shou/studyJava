package com.study.presentation.auth;

public class LoginResponse {
    private Long userId;
    private String username;
    private String role;
    private Long readerId;
    private String displayName;
    private String token;
    private String refreshToken;

    public LoginResponse() {}

    public LoginResponse(Long userId, String username, String role, Long readerId, String displayName) {
        this.userId = userId;
        this.username = username;
        this.role = role;
        this.readerId = readerId;
        this.displayName = displayName;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }

    public String getRole() {
        return role;
    }
    
    public Long getReaderId() {
        return readerId;
    }

    public String getDisplayName() {
        return displayName;
    }
    
    public void setUserId(Long userId) {
        this.userId = userId;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public void setReaderId(Long readerId) {
        this.readerId = readerId;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getRefreshToken() {
        return refreshToken;
    }

    public void setRefreshToken(String refreshToken) {
        this.refreshToken = refreshToken;
    }
}
