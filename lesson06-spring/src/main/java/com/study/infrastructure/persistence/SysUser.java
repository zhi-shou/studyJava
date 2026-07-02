package com.study.infrastructure.persistence;

public class SysUser {
    private Long id;
    private String username;
    private String password;
    private String role;
    private Long readerId;
    private Boolean enabled;

    public SysUser() {}

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getPassword() {
        return password;
    }

    public String getRole() {
        return role;
    }

    public Long getReaderId() {
        return readerId;
    }
    
    public void setId(Long id) {
        this.id = id;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public void setReaderId(Long readerId) {
        this.readerId = readerId;
    }

    public Boolean getEnabled() {
        return enabled;
    }

    public void setEnabled(Boolean enabled) {
        this.enabled = enabled;
    }
}
