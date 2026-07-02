package com.study.application.borrow;

import java.util.List;

import jakarta.validation.constraints.NotEmpty;

public class BorrowReturnBatchDTO {
    @NotEmpty(message = "borrowIds 不能为空")
    private List<Long> borrowIds;

    public List<Long> getBorrowIds() {
        return borrowIds;
    }

    public void setBorrowIds(List<Long> borrowIds) {
        this.borrowIds = borrowIds;
    }
}
