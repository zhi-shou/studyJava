package com.study.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.cache.CacheManager;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * 图书模型增加 category/cover 字段后，旧版 Redis 书单缓存会导致 /books 500。
 * 启动时清除 books、book 缓存，避免与旧序列化数据不兼容。
 */
@Component
public class BookCacheEvictionRunner {

    private static final Logger log = LoggerFactory.getLogger(BookCacheEvictionRunner.class);

    private final CacheManager cacheManager;

    public BookCacheEvictionRunner(CacheManager cacheManager) {
        this.cacheManager = cacheManager;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void evictStaleBookCaches() {
        evict("books");
        evict("book");
        log.info("已清除 books/book 缓存（避免旧版 Redis 数据导致 /books 500）");
    }

    private void evict(String cacheName) {
        var cache = cacheManager.getCache(cacheName);
        if (cache != null) {
            cache.clear();
        }
    }
}
