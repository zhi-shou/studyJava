package com.study.presentation.book;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.study.application.book.BookReviewService;
import com.study.application.book.dto.CreateBookReviewRequest;
import com.study.common.exception.BusinessException;
import com.study.common.web.ApiResponse;
import com.study.security.LoginUser;
import com.study.security.SecurityUtils;

import jakarta.validation.Valid;

@RestController
public class BookReviewController {

    private final BookReviewService bookReviewService;

    public BookReviewController(BookReviewService bookReviewService) {
        this.bookReviewService = bookReviewService;
    }

    @GetMapping("/book/{id}/reviews")
    public ApiResponse<BookReviewPageVO> listReviews(@PathVariable Long id) {
        LoginUser user = SecurityUtils.currentUserOrNull();
        Long readerId = user != null ? user.getReaderId() : null;
        return ApiResponse.success(bookReviewService.listReviews(id, readerId));
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/book/{id}/reviews/mine")
    public ApiResponse<BookReviewVO> myReview(@PathVariable Long id) {
        LoginUser user = SecurityUtils.currentUser();
        Long readerId = user.getReaderId();
        if (readerId == null) {
            throw new BusinessException(403, HttpStatus.FORBIDDEN, "仅读者可查看自己的评论");
        }
        return ApiResponse.success(bookReviewService.findMyReview(id, readerId));
    }

    @PreAuthorize("isAuthenticated()")
    @PostMapping("/book/{id}/reviews")
    public ApiResponse<BookReviewVO> upsertReview(
            @PathVariable Long id,
            @Valid @RequestBody CreateBookReviewRequest request) {
        LoginUser user = SecurityUtils.currentUser();
        Long readerId = user.getReaderId();
        if (readerId == null) {
            throw new BusinessException(403, HttpStatus.FORBIDDEN, "仅读者可发表评论");
        }
        return ApiResponse.success(bookReviewService.upsertReview(id, readerId, request));
    }
}
