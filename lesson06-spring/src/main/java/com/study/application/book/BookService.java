package com.study.application.book;

import org.springframework.stereotype.Service;
import java.util.List;
import org.springframework.data.redis.core.StringRedisTemplate;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.study.common.exception.BookNotFoundException;

import java.time.Duration;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import java.util.concurrent.ThreadLocalRandom;
import com.fasterxml.jackson.core.type.TypeReference;   
import lombok.extern.slf4j.Slf4j;    

import com.study.infrastructure.persistence.BookMapper;
import com.study.infrastructure.persistence.Book;
import com.study.infrastructure.persistence.BookCover;
import com.study.infrastructure.persistence.BookDeleted;
import com.study.infrastructure.persistence.BookDeletedMapper;
import com.study.infrastructure.persistence.BorrowMapper;
import com.study.RedisLockService;
import com.study.application.category.CategoryService;
import com.study.common.exception.BusinessException;
import com.study.common.web.PageResult;
import com.study.application.audit.AuditLogService;
import com.study.security.LoginUser;
import com.study.security.SecurityUtils;
import org.springframework.http.HttpStatus;


@Service
@Slf4j
public class BookService {

    public static final int DEFAULT_STOCK = 10;

    private final BookMapper bookMapper;
    private final BookDeletedMapper bookDeletedMapper;
    private final BorrowMapper borrowMapper;
    private final CategoryService categoryService;
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final RedisLockService redisLockService;
    private final AuditLogService auditLogService;

    public BookService(
            BookMapper bookMapper,
            BookDeletedMapper bookDeletedMapper,
            BorrowMapper borrowMapper,
            CategoryService categoryService,
            StringRedisTemplate redisTemplate,
            ObjectMapper objectMapper,
            RedisLockService redisLockService,
            AuditLogService auditLogService
    ) {
        this.bookMapper = bookMapper;
        this.bookDeletedMapper = bookDeletedMapper;
        this.borrowMapper = borrowMapper;
        this.categoryService = categoryService;
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
        this.redisLockService = redisLockService;
        this.auditLogService = auditLogService;
    }

    public String getWelcomeMessage() {
        return "Welcome to the Book Service!";
    }

    private Duration randomTtl(int baseSeconds, int randomRange) {
        int extra = ThreadLocalRandom.current().nextInt(randomRange);
        return Duration.ofSeconds(baseSeconds + extra);
    }

    private String normalizeOptionalText(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    @Cacheable(value = "book", key = "#id", sync = true)
    public Book getBookById(Long id) {
        log.debug(">>> 真正查库: getBookById: {}", id);

        String nullKey = "null:book:" + id;

        if("NULL".equals(redisTemplate.opsForValue().get(nullKey))) {
            log.debug(">>> 缓存命中: null:book: {}", id);
            throw new BookNotFoundException(id);
        }

        Book book = bookMapper.getBookById(id);
        if (book == null) {
            redisTemplate.opsForValue().set(nullKey, "NULL", randomTtl(60, 30));
            log.debug(">>> 缓存未命中: null:book: {}", id);
            throw new BookNotFoundException(id);
        }
        return book;
    }

    public int countActiveBorrowByBookId(Long bookId) {
        return borrowMapper.countActiveBorrowByBookId(bookId);
    }

    public PageResult<Book> pageBooks(int page, int size, Long categoryId, String keyword, Boolean lowStock, int stockMax) {
        int safePage = Math.max(page, 1);
        int safeSize = size > 0 ? Math.min(size, 100) : 10;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;
        if (categoryId != null) {
            categoryService.validateCategoryId(categoryId);
        }

        long total = bookMapper.countBooks(categoryId, kw, lowStock, stockMax);
        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);
        if (totalPages > 0 && safePage > totalPages) {
            safePage = totalPages;
        }

        int offset = (safePage - 1) * safeSize;
        List<Book> list = total == 0
                ? List.of()
                : bookMapper.pageBooks(categoryId, kw, lowStock, stockMax, offset, safeSize);
        return new PageResult<>(list, total, safePage, safeSize, totalPages);
    }

    public long suggestNextBookId() {
        return Math.max(bookMapper.getMaxId(), bookDeletedMapper.getMaxId()) + 1;
    }

    @Caching(evict = {
            @CacheEvict(value = "books", allEntries = true),
            @CacheEvict(value = "book", key = "#dto.id")
    })
    public String addBook(BookCreateDTO dto) {

        if (dto.getId() == null) {
            throw new IllegalArgumentException("ID不能为空");
        }
        if(bookMapper.getBookById(dto.getId()) != null) {
            throw new IllegalArgumentException("《" + dto.getTitle() + "》已存在");
        }
        if (bookDeletedMapper.findById(dto.getId()) != null) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST,
                    "该 id 在已删除图书中，请先恢复或更换 id");
        }
        Long categoryId = dto.getCategoryId();
        if (categoryId == null) {
            categoryId = categoryService.getDefaultCategory().getId();
        } else {
            categoryService.validateCategoryId(categoryId);
        }
        Book book = new Book();
        book.setId(dto.getId());
        book.setTitle(dto.getTitle());
        book.setAuthor(dto.getAuthor());
        book.setIsbn(normalizeOptionalText(dto.getIsbn()));
        book.setPublisher(normalizeOptionalText(dto.getPublisher()));
        book.setCategoryId(categoryId);
        book.setStock(dto.getStock() != null ? dto.getStock() : DEFAULT_STOCK);
        bookMapper.insertBook(book);
        return "添加成功：《" + dto.getTitle() + "》";
    }

    @Caching(evict = {
            @CacheEvict(value = "books", allEntries = true),
            @CacheEvict(value = "book", key = "#id")
    })
    public String deleteBook(Long id) {
        Book book = bookMapper.getBookById(id);
        if (book == null) {
            throw new BookNotFoundException(id);
        }
        int activeBorrows = borrowMapper.countActiveBorrowByBookId(id);
        if (activeBorrows > 0) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST,
                    "该书尚有 " + activeBorrows + " 笔未归还借阅，无法删除");
        }

        BookDeleted deleted = new BookDeleted();
        deleted.setId(book.getId());
        deleted.setTitle(book.getTitle());
        deleted.setAuthor(book.getAuthor());
        deleted.setCategoryId(book.getCategoryId());
        deleted.setCoverUrl(book.getCoverUrl());
        deleted.setStock(book.getStock() != null ? book.getStock() : 0);
        BookCover cover = bookMapper.findCoverByBookId(id);
        if (cover != null && cover.getCoverImage() != null && cover.getCoverImage().length > 0) {
            deleted.setCoverImage(cover.getCoverImage());
            deleted.setCoverContentType(cover.getCoverContentType());
        }
        bookDeletedMapper.insert(deleted);
        bookMapper.deleteById(id);
        LoginUser operator = SecurityUtils.currentUserOrNull();
        auditLogService.log(operator, "DELETE_BOOK", "BOOK", id, "删除图书《" + book.getTitle() + "》");
        return "删除成功：《" + book.getTitle() + "》已移入回收站";
    }

    @Caching(evict = {
            @CacheEvict(value = "books", allEntries = true),
            @CacheEvict(value = "book", key = "#id")
    })
    public String restoreBook(Long id) {
        BookDeleted deleted = bookDeletedMapper.findById(id);
        if (deleted == null) {
            throw new BusinessException(404, HttpStatus.NOT_FOUND, "回收站中找不到 id=" + id + " 的图书");
        }
        if (bookMapper.getBookById(id) != null) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "该图书已在书单中，无需恢复");
        }

        Book book = new Book();
        book.setId(deleted.getId());
        book.setTitle(deleted.getTitle());
        book.setAuthor(deleted.getAuthor());
        book.setCategoryId(deleted.getCategoryId());
        book.setStock(deleted.getStock() != null ? deleted.getStock() : DEFAULT_STOCK);
        bookMapper.insertBook(book);
        if (deleted.getCoverImage() != null && deleted.getCoverImage().length > 0) {
            bookMapper.updateCover(id, deleted.getCoverImage(), deleted.getCoverContentType());
        }
        bookDeletedMapper.deleteById(id);
        return "恢复成功：《" + deleted.getTitle() + "》";
    }

    public List<BookDeleted> listDeletedBooks() {
        return bookDeletedMapper.findAll();
    }

    public PageResult<BookDeleted> pageDeletedBooks(int page, int size, String keyword) {
        int safePage = Math.max(page, 1);
        int safeSize = size > 0 ? Math.min(size, 100) : 10;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;

        long total = bookDeletedMapper.countDeleted(kw);
        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);
        if (totalPages > 0 && safePage > totalPages) {
            safePage = totalPages;
        }

        int offset = (safePage - 1) * safeSize;
        List<BookDeleted> list = total == 0
                ? List.of()
                : bookDeletedMapper.pageDeleted(kw, offset, safeSize);
        return new PageResult<>(list, total, safePage, safeSize, totalPages);
    }

    @Caching(evict = {
            @CacheEvict(value = "books", allEntries = true),
            @CacheEvict(value = "book", key = "#id")
    })
    public String updateBook(Long id, BookUpdateDTO dto) {
        Book book = bookMapper.getBookById(id);
        if(book == null) {
            throw new BookNotFoundException(id);
        }
        book.setTitle(dto.getTitle());
        book.setAuthor(dto.getAuthor());
        book.setIsbn(normalizeOptionalText(dto.getIsbn()));
        book.setPublisher(normalizeOptionalText(dto.getPublisher()));
        if (dto.getCategoryId() != null) {
            categoryService.validateCategoryId(dto.getCategoryId());
            book.setCategoryId(dto.getCategoryId());
        }
        if (dto.getStock() != null) {
            if (dto.getStock() < 0) {
                throw new BusinessException(400, HttpStatus.BAD_REQUEST, "库存不能为负数");
            }
            book.setStock(dto.getStock());
        }
        bookMapper.updateBook(book);
        return "更新成功：《" + book.getTitle() + "》";
    }

    @Cacheable(value = "books", key = "#categoryId == null ? 'all' : ('cat:' + #categoryId)", sync = true)
    public List<Book> getAllBooks(Long categoryId) {
        log.debug(">>> 真正查库: getAllBooks categoryId={}", categoryId);
        if (categoryId == null) {
            return bookMapper.getAllBooks();
        }
        categoryService.validateCategoryId(categoryId);
        return bookMapper.getBooksByCategoryId(categoryId);
    }

    private void evictManualBooksCache() {
        redisTemplate.delete("books:manual:all");
    }

    @Caching(evict = {
            @CacheEvict(value = "books", allEntries = true),
            @CacheEvict(value = "book", key = "#bookId")
    })
    public int decreaseStock(Long bookId) {
        int rows = bookMapper.decreaseStock(bookId);
        if (rows > 0) {
            evictManualBooksCache();
        }
        return rows;
    }

    @Caching(evict = {
            @CacheEvict(value = "books", allEntries = true),
            @CacheEvict(value = "book", key = "#bookId")
    })
    public void increaseStock(Long bookId) {
        bookMapper.increaseStock(bookId);
        evictManualBooksCache();
    }

    public List<Book> getAllBooksWithLock() {
        String cacheKey = "books:manual:all";
        String lockKey = "lock:books:all";
        String requestId = redisLockService.newRequestId();

        String json = redisTemplate.opsForValue().get(cacheKey);

        if(json != null) {
            try {
                return objectMapper.readValue(json, new TypeReference<List<Book>>() {});
            } catch (Exception e) {
                log.warn("读取书单缓存失败，将查库: {}", e.getMessage());
            }
        }

        if(redisLockService.tryLock(lockKey, requestId, 10L)) {
            try {
                log.debug(">>> 获取锁成功: {}", lockKey);
                List<Book> books = bookMapper.getAllBooks();
                String data = objectMapper.writeValueAsString(books);
                redisTemplate.opsForValue().set(cacheKey, data, randomTtl(300, 60));
                return books;
            } catch (Exception e) {
                log.error("加锁后写书单缓存失败，降级查库", e);
                return bookMapper.getAllBooks();
            } finally {
                redisLockService.unlock(lockKey, requestId);
                log.debug(">>> 释放锁成功: {}", lockKey);
            }
        } else {
            try {
                Thread.sleep(50);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            json = redisTemplate.opsForValue().get(cacheKey);
            if (json != null) {
                try {
                    return objectMapper.readValue(json, new TypeReference<List<Book>>() {});
                } catch (Exception e) {
                    log.warn("二次读取书单缓存失败，将查库: {}", e.getMessage());
                }
            } 
            return bookMapper.getAllBooks();
        }
    }
}
