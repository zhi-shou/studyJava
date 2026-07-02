package com.study;

public class BorrowRequest {
    private Long id;
    private Long bookId;
    private Long readerId;
    private String borrowDate;
    private String returnDate;



    public BorrowRequest() {}

    public BorrowRequest(Long id, Long bookId, Long readerId, String borrowDate, String returnDate) {
        this.id = id;
        this.bookId = bookId;
        this.readerId = readerId;
        this.borrowDate = borrowDate;
        this.returnDate = returnDate;
    }

    public Long getId() {
        return id;
    }

    public Long getBookId() {
        return bookId;
    }
    
    public Long getReaderId() {
        return readerId;
    }

    public String getBorrowDate() {
        return borrowDate;
    }

    public String getReturnDate() {
        return returnDate;
    }

    public void setBorrowDate(String borrowDate) {
        this.borrowDate = borrowDate;
    }

    public void setReturnDate(String returnDate) {
        this.returnDate = returnDate;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }
    
    public void setReaderId(Long readerId) {
        this.readerId = readerId;
    }
}
