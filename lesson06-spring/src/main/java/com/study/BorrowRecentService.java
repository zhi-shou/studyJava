package com.study;

import org.springframework.stereotype.Service;
import org.springframework.data.redis.core.StringRedisTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.ArrayList;
import com.study.infrastructure.persistence.Book;
import com.study.infrastructure.persistence.BookMapper;

@Service
public class BorrowRecentService {
    private static final String RECENT_KEY = "recent:borrow";

    private static final long MAX_SIZE = 10;

    private final StringRedisTemplate redisTemplate;
    private final BookMapper bookMapper;

    public BorrowRecentService(StringRedisTemplate redisTemplate, BookMapper bookMapper) {
        this.redisTemplate = redisTemplate;
        this.bookMapper = bookMapper;
    }

    public void pushRecent(BorrowRequest request) {
        String bookTitle = "书ID=" + request.getBookId();
        Book book = bookMapper.getBookById(request.getBookId());
        if (book !=null) {
            bookTitle = book.getTitle();
        }

        String time = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        String line = "读者" + request.getReaderId() + "在" + time + "借阅了" + bookTitle;

        redisTemplate.opsForList().leftPush(RECENT_KEY, line);

        redisTemplate.opsForList().trim(RECENT_KEY, 0, MAX_SIZE - 1);
    }

    public List<String> getRecent() {
        List<String> list = redisTemplate.opsForList().range(RECENT_KEY, 0, -1);
        if (list == null || list.isEmpty()) {
            return new ArrayList<>();
        }
        return list;
    }
}
