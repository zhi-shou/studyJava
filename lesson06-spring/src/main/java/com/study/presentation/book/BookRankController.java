package com.study.presentation.book;

import java.util.ArrayList;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.study.BookStatesService;
import com.study.application.book.BookService;
import com.study.common.web.ApiResponse;
import com.study.infrastructure.persistence.Book;

@RestController
public class BookRankController {

    private final BookStatesService bookStatesService;
    private final BookService bookService;

    public BookRankController(BookStatesService bookStatesService, BookService bookService) {
        this.bookStatesService = bookStatesService;
        this.bookService = bookService;
    }

    @GetMapping("/books/rank")
    public ApiResponse<List<BookVO>> rank(@RequestParam(defaultValue = "10") int top) {
        int safeTop = Math.max(1, Math.min(top, 20));
        List<Long> bookIds = bookStatesService.getTopBookIds(safeTop);
        List<BookVO> list = new ArrayList<>();
        for (Long bookId : bookIds) {
            try {
                Book book = bookService.getBookById(bookId);
                list.add(BookVO.from(book));
            } catch (Exception ignored) {
                // book may have been deleted
            }
        }
        return ApiResponse.success(list);
    }
}
