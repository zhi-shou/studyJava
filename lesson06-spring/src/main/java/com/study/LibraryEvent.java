package com.study;

public class LibraryEvent {
    public static final String TYPE_BORROWED = "book.borrowed";
    public static final String TYPE_RETURNED = "book.returned";
    public static final String TYPE_TEST_FAIL = "book.test.fail";

    private String messageId;
    private String eventType;
    private Long borrowId;
    private Long bookId;
    private Long readerId;
    private String occurredAt;

    public LibraryEvent(){}

    public String getMessageId() {
        return messageId;
    }

    public void setMessageId(String messageId) {
        this.messageId = messageId;
    }
    
    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
    }
    
    public Long getBorrowId() {
        return borrowId;
    }

    public void setBorrowId(Long borrowId) {
        this.borrowId = borrowId;
    }
    
    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }
    
    public Long getReaderId() {
        return readerId;
    }

    public void setReaderId(Long readerId) {
        this.readerId = readerId;
    }

    public String getOccurredAt() {
        return occurredAt;
    }
    
    public void setOccurredAt(String occurredAt) {
        this.occurredAt = occurredAt;
    }
}
