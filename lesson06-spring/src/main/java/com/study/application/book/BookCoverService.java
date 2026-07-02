package com.study.application.book;

import java.io.IOException;
import java.util.Set;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.study.common.exception.BookNotFoundException;
import com.study.common.exception.BusinessException;
import com.study.infrastructure.persistence.BookCover;
import com.study.infrastructure.persistence.BookDeletedMapper;
import com.study.infrastructure.persistence.BookMapper;

@Service
public class BookCoverService {

    public static final long MAX_COVER_BYTES = 1024 * 1024;

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
    );

    private final BookMapper bookMapper;
    private final BookDeletedMapper bookDeletedMapper;

    public BookCoverService(BookMapper bookMapper, BookDeletedMapper bookDeletedMapper) {
        this.bookMapper = bookMapper;
        this.bookDeletedMapper = bookDeletedMapper;
    }

    public BookCover getCover(Long bookId) {
        BookCover cover = loadCover(bookId);
        if (cover == null) {
            throw new BookNotFoundException(bookId);
        }
        return cover;
    }

    private BookCover loadCover(Long bookId) {
        BookCover cover = bookMapper.findCoverByBookId(bookId);
        if (hasImage(cover)) {
            return cover;
        }
        cover = bookDeletedMapper.findCoverByBookId(bookId);
        return hasImage(cover) ? cover : null;
    }

    private boolean hasImage(BookCover cover) {
        return cover != null && cover.getCoverImage() != null && cover.getCoverImage().length > 0;
    }

    @Caching(evict = {
            @CacheEvict(value = "books", allEntries = true),
            @CacheEvict(value = "book", key = "#bookId")
    })
    public String uploadCover(Long bookId, MultipartFile file) {
        if (bookMapper.getBookById(bookId) == null) {
            throw new BookNotFoundException(bookId);
        }

        byte[] bytes = readAndValidate(file);
        String contentType = normalizeContentType(file.getContentType());
        bookMapper.updateCover(bookId, bytes, contentType);
        return "封面上传成功";
    }

    private byte[] readAndValidate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "请选择封面图片");
        }
        if (file.getSize() > MAX_COVER_BYTES) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "封面图片不能超过 1MB");
        }

        String contentType = normalizeContentType(file.getContentType());
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "仅支持 JPG、PNG、WebP、GIF 格式");
        }

        try {
            byte[] bytes = file.getBytes();
            if (bytes.length > MAX_COVER_BYTES) {
                throw new BusinessException(400, HttpStatus.BAD_REQUEST, "封面图片不能超过 1MB");
            }
            return bytes;
        } catch (IOException e) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "读取封面图片失败");
        }
    }

    private String normalizeContentType(String contentType) {
        if (contentType == null || contentType.isBlank()) {
            return "";
        }
        return contentType.split(";")[0].trim().toLowerCase();
    }
}
