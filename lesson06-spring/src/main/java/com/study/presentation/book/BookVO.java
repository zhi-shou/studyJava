package com.study.presentation.book;

import com.study.infrastructure.persistence.Book;
import com.study.infrastructure.persistence.BookDeleted;

public class BookVO {
    private Long id;
    private String title;
    private String author;
    private String isbn;
    private String publisher;
    private Long categoryId;
    private String categoryName;
    private Boolean hasCover;
    private Integer stock;
    /** 未归还借阅笔数（详情接口填充） */
    private Integer activeBorrowCount;

    public BookVO(){}

    public BookVO(Long id, String title, String author, Long categoryId, String categoryName, Boolean hasCover, Integer stock) {
        this(id, title, author, categoryId, categoryName, hasCover, stock, null);
    }

    public BookVO(Long id, String title, String author, Long categoryId, String categoryName, Boolean hasCover, Integer stock, Integer activeBorrowCount) {
        this.id = id;
        this.title = title;
        this.author = author;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.hasCover = hasCover;
        this.stock = stock;
        this.activeBorrowCount = activeBorrowCount;
    }

    public static BookVO from(Book book) {
        BookVO vo = new BookVO(
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getCategoryId(),
                book.getCategoryName(),
                Boolean.TRUE.equals(book.getHasCover()),
                book.getStock()
        );
        vo.setIsbn(book.getIsbn());
        vo.setPublisher(book.getPublisher());
        return vo;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getAuthor() {
        return author;
    }

    public String getIsbn() {
        return isbn;
    }

    public void setIsbn(String isbn) {
        this.isbn = isbn;
    }

    public String getPublisher() {
        return publisher;
    }

    public void setPublisher(String publisher) {
        this.publisher = publisher;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public Boolean getHasCover() {
        return hasCover;
    }

    public Integer getStock() {
        return stock;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setAuthor(String author) {
        this.author = author;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public void setHasCover(Boolean hasCover) {
        this.hasCover = hasCover;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public Integer getActiveBorrowCount() {
        return activeBorrowCount;
    }

    public void setActiveBorrowCount(Integer activeBorrowCount) {
        this.activeBorrowCount = activeBorrowCount;
    }
}
