package com.study.application.borrow;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class BorrowCreateDTO {
    @NotNull(message = "bookId 不能为空")
    private Long bookId;

    @NotNull(message = "borrowDays 不能为空")
    @Min(value = 1, message = "借阅天数至少 1 天")
    @Max(value = 365, message = "借阅天数不能超过 365 天")
    private Integer borrowDays;

    public BorrowCreateDTO() {}

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public Integer getBorrowDays() {
        return borrowDays;
    }

    public void setBorrowDays(Integer borrowDays) {
        this.borrowDays = borrowDays;
    }
}
