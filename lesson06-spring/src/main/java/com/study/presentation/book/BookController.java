package com.study.presentation.book;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.study.common.web.ApiResponse;
import com.study.common.web.PageResult;

import com.study.application.book.BookCoverService;
import com.study.application.book.BookService;
import com.study.application.book.BookCreateDTO;
import com.study.application.book.BookUpdateDTO;
import com.study.infrastructure.persistence.Book;
import com.study.infrastructure.persistence.BookCover;
import com.study.infrastructure.persistence.BookDeleted;

@RestController
public class BookController {

    private final BookService bookService;
    private final BookCoverService bookCoverService;

    public BookController(BookService bookService, BookCoverService bookCoverService) {
        this.bookService = bookService;
        this.bookCoverService = bookCoverService;
    }

    @GetMapping("/book/{id}")
    public ApiResponse<BookVO> getBook(@PathVariable Long id) {
        BookVO vo = BookVO.from(bookService.getBookById(id));
        vo.setActiveBorrowCount(bookService.countActiveBorrowByBookId(id));
        return ApiResponse.success(vo);
    }

    @GetMapping("/book/{id}/cover")
    public ResponseEntity<byte[]> getBookCover(@PathVariable Long id) {
        BookCover cover = bookCoverService.getCover(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(cover.getCoverContentType()))
                .cacheControl(CacheControl.noCache())
                .body(cover.getCoverImage());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(value = "/book/{id}/cover", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<String> uploadBookCover(
            @PathVariable Long id,
            @RequestPart("cover") MultipartFile cover) {
        return ApiResponse.success(bookCoverService.uploadCover(id, cover));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/book")
    public ApiResponse<String> addBook(@Valid @RequestBody BookCreateDTO dto) {
        return ApiResponse.success(bookService.addBook(dto));
    }

    @GetMapping("/books")
    public ApiResponse<List<BookVO>> getAllBooks(
            @RequestParam(required = false) Long categoryId
    ) {
        List<BookVO> books = bookService.getAllBooks(categoryId).stream()
            .map(BookVO::from)
            .collect(Collectors.toList());
        return ApiResponse.success(books);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/books/page")
    public ApiResponse<PageResult<BookVO>> pageBooks(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Boolean lowStock,
            @RequestParam(defaultValue = "3") int stockMax
    ) {
        PageResult<Book> result = bookService.pageBooks(page, size, categoryId, keyword, lowStock, stockMax);
        List<BookVO> list = result.getList().stream()
                .map(BookVO::from)
                .collect(Collectors.toList());
        PageResult<BookVO> vo = new PageResult<>(
                list,
                result.getTotal(),
                result.getPage(),
                result.getSize(),
                result.getTotalPages()
        );
        return ApiResponse.success(vo);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/books/next-id")
    public ApiResponse<Long> suggestNextBookId() {
        return ApiResponse.success(bookService.suggestNextBookId());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/books/deleted/page")
    public ApiResponse<PageResult<DeletedBookVO>> pageDeletedBooks(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword
    ) {
        PageResult<BookDeleted> result = bookService.pageDeletedBooks(page, size, keyword);
        List<DeletedBookVO> list = result.getList().stream()
                .map(DeletedBookVO::from)
                .collect(Collectors.toList());
        PageResult<DeletedBookVO> vo = new PageResult<>(
                list,
                result.getTotal(),
                result.getPage(),
                result.getSize(),
                result.getTotalPages()
        );
        return ApiResponse.success(vo);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/books/deleted")
    public ApiResponse<List<DeletedBookVO>> getDeletedBooks() {
        List<DeletedBookVO> list = bookService.listDeletedBooks().stream()
                .map(DeletedBookVO::from)
                .collect(Collectors.toList());
        return ApiResponse.success(list);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/book/{id}")
    public ApiResponse<String> updateBook(@PathVariable Long id, @Valid @RequestBody BookUpdateDTO dto) {
        return ApiResponse.success(bookService.updateBook(id, dto));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/book/{id}")
    public ApiResponse<String> deleteBook(@PathVariable Long id) {
        return ApiResponse.success(bookService.deleteBook(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/book/{id}/restore")
    public ApiResponse<String> restoreBook(@PathVariable Long id) {
        return ApiResponse.success(bookService.restoreBook(id));
    }
}
