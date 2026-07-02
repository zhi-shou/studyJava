package com.study;

import org.springframework.stereotype.Service;

import com.study.common.exception.BookNotFoundException;

import org.springframework.data.redis.core.StringRedisTemplate;
import java.util.Map;
import java.util.HashMap;
import com.study.infrastructure.persistence.Book;
import com.study.infrastructure.persistence.BookMapper;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class BookHashCacheService {

    private final StringRedisTemplate redisTemplate;
    private final BookMapper bookMapper;

    public BookHashCacheService(StringRedisTemplate redisTemplate, BookMapper bookMapper) {
        this.redisTemplate = redisTemplate;
        this.bookMapper = bookMapper;
    }

    public void saveBookToHash(Book book) {
        String cacheKey = "book:hash:" + book.getId();

        Map<String, String> fields = new HashMap<>();
        fields.put("id", book.getId().toString());
        fields.put("title", book.getTitle());
        fields.put("author", book.getAuthor() == null ? "" : book.getAuthor());

        redisTemplate.opsForHash().putAll(cacheKey, fields);
    }

    public Book getBookFromHash(Long id) {
        String cacheKey = "book:hash:" + id;
        Object titleObj = redisTemplate.opsForHash().get(cacheKey, "title");

        if (titleObj != null) {
            log.info("hash cache hit: {}", cacheKey);
            return buildBookFromHash(cacheKey);
        }

        log.info("hash cache miss: {}", cacheKey);
        Book book = bookMapper.getBookById(id);
        if (book == null) {
            throw new BookNotFoundException(id);
        }
        saveBookToHash(book);
        return book;
    }

    public String getBookTitleFromHash(Long id) {
        String cacheKey = "book:hash:" + id;
        Object title = redisTemplate.opsForHash().get(cacheKey, "title");
        if (title != null) {
            log.info("hash cache hit: {}", cacheKey);
            return (String) title;
        }

        log.info("hash cache miss: {}", cacheKey);
        Book book = getBookFromHash(id);
        return book.getTitle();
    }

    public Book buildBookFromHash(String cacheKey) {
        Map<Object, Object> fields = redisTemplate.opsForHash().entries(cacheKey);
        Book book = new Book();
        book.setId(Long.parseLong(fields.get("id").toString()));
        book.setTitle(fields.get("title").toString());
        Object author = fields.get("author");
        book.setAuthor(author == null ? null : author.toString());
        return book;
    }

    public void deleteBookFromHash(Long id) {
        String cacheKey = "book:hash:" + id;
        redisTemplate.delete(cacheKey);
    }
}
