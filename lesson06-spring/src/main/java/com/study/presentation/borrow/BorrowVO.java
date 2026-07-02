package com.study.presentation.borrow;

import com.study.application.borrow.BorrowRecordDTO;

public class BorrowVO {
    private Long id;
    private Long bookId;
    private String title;
    private String name;
    private String borrowDate;
    private String returnDate;
    private Integer borrowDays;
    private Boolean hasCover;

    public BorrowVO() {}

    public static BorrowVO from(BorrowRecordDTO record) {
        BorrowVO vo = new BorrowVO();
        vo.setId(record.getId());
        vo.setBookId(record.getBookId());
        vo.setTitle(record.getTitle());
        vo.setName(record.getName());
        vo.setBorrowDate(record.getBorrowDate());
        vo.setReturnDate(record.getReturnDate());
        vo.setBorrowDays(record.getBorrowDays());
        vo.setHasCover(record.getHasCover());
        return vo;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getBorrowDate() {
        return borrowDate;
    }

    public void setBorrowDate(String borrowDate) {
        this.borrowDate = borrowDate;
    }

    public String getReturnDate() {
        return returnDate;
    }

    public void setReturnDate(String returnDate) {
        this.returnDate = returnDate;
    }

    public Integer getBorrowDays() {
        return borrowDays;
    }

    public void setBorrowDays(Integer borrowDays) {
        this.borrowDays = borrowDays;
    }

    public Boolean getHasCover() {
        return hasCover;
    }

    public void setHasCover(Boolean hasCover) {
        this.hasCover = hasCover;
    }
}
