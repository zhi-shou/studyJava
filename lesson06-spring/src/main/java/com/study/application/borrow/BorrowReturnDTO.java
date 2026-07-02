package com.study.application.borrow;

import jakarta.validation.constraints.NotNull;

public class BorrowReturnDTO {
    @NotNull(message = "borrowId 不能为空")
    private Long borrowId;

    public BorrowReturnDTO() {}

    public Long getBorrowId() {
        return borrowId;
    }

    public void setBorrowId(Long borrowId) {
        this.borrowId = borrowId;
    }
}
