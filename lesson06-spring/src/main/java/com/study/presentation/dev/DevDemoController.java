package com.study.presentation.dev;

import java.util.List;
import java.util.Set;

import org.springframework.context.annotation.Profile;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import com.study.infrastructure.persistence.Book;
import com.study.BookHashCacheService;
import com.study.BookObjectCacheService;
import com.study.BookRankItem;
import com.study.BookStatesService;
import com.study.BorrowRecentService;
import com.study.application.book.BookService;

@RestController
@Profile("dev")
public class DevDemoController {

    private final BookService bookService;
    private final BookHashCacheService bookHashCacheService;
    private final BookStatesService bookStatesService;
    private final BookObjectCacheService bookObjectCacheService;
    private final StringRedisTemplate stringRedisTemplate;
    private final BorrowRecentService borrowRecentService;

    public DevDemoController(
            BookService bookService,
            BookHashCacheService bookHashCacheService,
            BookStatesService bookStatesService,
            BookObjectCacheService bookObjectCacheService,
            StringRedisTemplate stringRedisTemplate,
            BorrowRecentService borrowRecentService) {
        this.bookService = bookService;
        this.bookHashCacheService = bookHashCacheService;
        this.bookStatesService = bookStatesService;
        this.bookObjectCacheService = bookObjectCacheService;
        this.stringRedisTemplate = stringRedisTemplate;
        this.borrowRecentService = borrowRecentService;
    }

    @GetMapping("/hello")
    public String hello() {
        return bookService.getWelcomeMessage();
    }

    @GetMapping("/redis-test")
    public String redisTest() {
        stringRedisTemplate.opsForValue().set("test", "Hello, Redis!");
        return stringRedisTemplate.opsForValue().get("test");
    }

    @GetMapping("/borrows/recent")
    public List<String> getRecentBorrows() {
        return borrowRecentService.getRecent();
    }

    @GetMapping("/book/hash/{id}")
    public Book getBookFromHash(@PathVariable Long id) {
        return bookHashCacheService.getBookFromHash(id);
    }

    @GetMapping("/book/hash/title/{id}")
    public String getBookTitleFromHash(@PathVariable Long id) {
        return bookHashCacheService.getBookTitleFromHash(id);
    }

    @GetMapping("/books/rank")
    public List<BookRankItem> getBookRank() {
        return bookStatesService.getTopNBooks(5);
    }

    @GetMapping("/book/readers/{id}")
    public Set<String> getReadersByBookId(@PathVariable Long id) {
        return bookStatesService.getReadersByBookId(id);
    }

    @GetMapping("/book/object/{id}")
    public Book getBookObjectCache(@PathVariable Long id) {
        return bookObjectCacheService.getBookObject(id);
    }
}