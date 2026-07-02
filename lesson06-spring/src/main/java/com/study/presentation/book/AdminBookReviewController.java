package com.study.presentation.book;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.study.application.book.BookReviewService;
import com.study.application.book.dto.SetReviewHiddenRequest;
import com.study.common.web.ApiResponse;
import com.study.common.web.PageResult;
import com.study.security.SecurityUtils;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/admin/reviews")
@PreAuthorize("hasRole('ADMIN')")
public class AdminBookReviewController {

    private final BookReviewService bookReviewService;

    public AdminBookReviewController(BookReviewService bookReviewService) {
        this.bookReviewService = bookReviewService;
    }

    @GetMapping("/page")
    public ApiResponse<PageResult<AdminBookReviewVO>> pageReviews(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String visibility) {
        return ApiResponse.success(bookReviewService.pageReviewsForAdmin(page, size, keyword, visibility));
    }

    @GetMapping("/{id}")
    public ApiResponse<AdminBookReviewVO> getReview(@PathVariable Long id) {
        return ApiResponse.success(bookReviewService.getReviewForAdmin(id));
    }

    @PutMapping("/{id}/approve")
    public ApiResponse<Void> approve(@PathVariable Long id) {
        bookReviewService.approveReview(id, SecurityUtils.currentUser());
        return ApiResponse.success(null);
    }

    @PutMapping("/{id}/hidden")
    public ApiResponse<Void> setHidden(
            @PathVariable Long id,
            @Valid @RequestBody SetReviewHiddenRequest request) {
        bookReviewService.setReviewHidden(id, Boolean.TRUE.equals(request.getHidden()), SecurityUtils.currentUser());
        return ApiResponse.success(null);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteReview(@PathVariable Long id) {
        bookReviewService.deleteReview(id, SecurityUtils.currentUser());
        return ApiResponse.success(null);
    }
}
