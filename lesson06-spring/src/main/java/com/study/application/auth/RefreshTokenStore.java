package com.study.application.auth;

import java.time.Duration;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class RefreshTokenStore {
    private static final String KEY_PREFIX = "auth:refresh:";

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final long refreshExpirationMs;

    public RefreshTokenStore(
            StringRedisTemplate redisTemplate,
            ObjectMapper objectMapper,
            @Value("${jwt.refresh-expiration-ms}") long refreshExpirationMs) {
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    public String create(RefreshTokenSession session) {
        String token = UUID.randomUUID().toString().replace("-", "");
        try {
            String json = objectMapper.writeValueAsString(session);
            redisTemplate.opsForValue().set(
                    KEY_PREFIX + token,
                    json,
                    Duration.ofMillis(refreshExpirationMs));
            return token;
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("refresh token 序列化失败", e);
        }
    }

    public RefreshTokenSession find(String token) {
        if (token == null || token.isBlank()) {
            return null;
        }
        String json = redisTemplate.opsForValue().get(KEY_PREFIX + token);
        if (json == null || json.isBlank()) {
            return null;
        }
        try {
            return objectMapper.readValue(json, RefreshTokenSession.class);
        } catch (JsonProcessingException e) {
            return null;
        }
    }

    public void revoke(String token) {
        if (token == null || token.isBlank()) {
            return;
        }
        redisTemplate.delete(KEY_PREFIX + token);
    }
}
