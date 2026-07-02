package com.study;

import org.springframework.stereotype.Service;

import com.study.common.exception.BookNotFoundException;

import org.springframework.data.redis.core.RedisTemplate;
import com.study.infrastructure.persistence.Book;
import com.study.infrastructure.persistence.BookMapper;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class BookObjectCacheService {
    private final RedisTemplate<String, Object> redisTemplate;
    private final BookMapper bookMapper;

    public BookObjectCacheService(RedisTemplate<String, Object> redisTemplate, BookMapper bookMapper) {
        this.redisTemplate = redisTemplate;
        this.bookMapper = bookMapper;
    }

    public void saveBookObject(Book book) {
        String key = "book:" + book.getId();
        redisTemplate.opsForValue().set(key, book);
    }

    public Book getBookObject(Long id) {
        String key = "book:" + id;
        Object cached = redisTemplate.opsForValue().get(key);

        if(cached != null) {
            log.info("从缓存中获取图书: {}", id);
            return (Book) cached;
        }

        log.info("从数据库中获取图书: {}", id);
        Book book = bookMapper.getBookById(id);
        if (book == null) {
            throw new BookNotFoundException(id);
        }
        saveBookObject(book);
        return book;
    }

    public void deleteBookObject(Long id) {
        String key = "book:" + id;
        redisTemplate.delete(key);
    }
}
