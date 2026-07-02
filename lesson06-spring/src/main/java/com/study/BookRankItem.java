package com.study;

public class BookRankItem {
    private String title;
    private Long borrowCount;

    public BookRankItem() {}

    public BookRankItem(String title, Long borrowCount) {
        this.title = title;
        this.borrowCount = borrowCount;
    }

    public String getTitle() {
        return title;
    }

    public Long getBorrowCount() {
        return borrowCount;
    }
    
    public void setTitle(String title) {
        this.title = title;
    }

    public void setBorrowCount(Long borrowCount) {
        this.borrowCount = borrowCount;
    }
}
