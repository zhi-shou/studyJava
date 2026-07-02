package com.study;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import java.time.Duration;
import java.util.Collections;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import java.util.UUID;

@Service
public class RedisLockService {
    private final StringRedisTemplate redisTemplate;

    public RedisLockService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    private static final String UNLOCK_LUA = 
        "if redis.call('get', KEYS[1]) == ARGV[1] then" +
        "    return redis.call('del', KEYS[1])" +
        "else" +
        "    return 0" +
        "end";

    /**
     * 尝试获取锁
     * @param lockKey 锁的key
     * @param required 锁的值
     * @param expireSec 锁的过期时间
     * @return 是否获取成功
     */
    public boolean tryLock(String lockKey, String required, Long expireSec) {
        Boolean ok = redisTemplate.opsForValue().setIfAbsent(lockKey, required, Duration.ofSeconds(expireSec));
        return Boolean.TRUE.equals(ok);
    }

    public void unlock(String lockKey, String requestId) {
        DefaultRedisScript<Long> script = new DefaultRedisScript<>();
        script.setScriptText(UNLOCK_LUA);
        script.setResultType(Long.class);

        Long result = redisTemplate.execute(script,Collections.singletonList(lockKey), requestId);
        if (result == null || result == 0) {
            throw new IllegalStateException("锁不存在或已过期");
        }
    }

    public String newRequestId() {
        return UUID.randomUUID().toString();
    }
}

