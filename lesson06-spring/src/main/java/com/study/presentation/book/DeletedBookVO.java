package com.study.presentation.book;

import com.study.infrastructure.persistence.BookDeleted;

public class DeletedBookVO {
    private Long id;
    private String title;
    private String author;
    private Long categoryId;
    private Boolean hasCover;
    private Integer stock;
    private String deletedAt;

    public static DeletedBookVO from(BookDeleted deleted) {
        DeletedBookVO vo = new DeletedBookVO();
        vo.setId(deleted.getId());
        vo.setTitle(deleted.getTitle());
        vo.setAuthor(deleted.getAuthor());
        vo.setCategoryId(deleted.getCategoryId());
        vo.setHasCover(Boolean.TRUE.equals(deleted.getHasCover()));
        vo.setStock(deleted.getStock());
        vo.setDeletedAt(deleted.getDeletedAt());
        return vo;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getAuthor() {
        return author;
    }

    public void setAuthor(String author) {
        this.author = author;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public Boolean getHasCover() {
        return hasCover;
    }

    public void setHasCover(Boolean hasCover) {
        this.hasCover = hasCover;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public String getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(String deletedAt) {
        this.deletedAt = deletedAt;
    }
}
