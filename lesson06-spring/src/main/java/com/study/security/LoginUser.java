package com.study.security;

public class LoginUser {
    private final Long userId;
    private final String role;
    private final Long readerId;

    public LoginUser(Long userId, String role, Long readerId) {
        this.userId = userId;
        this.role = role;
        this.readerId = readerId;
    }

    public Long getUserId() {
        return userId;
    }

    public String getRole() {
        return role;
    }

    public Long getReaderId() {
        return readerId;
    }
}
