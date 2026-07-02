package com.study.presentation.book;

import java.util.List;

public class BookReviewPageVO {
    private List<BookReviewVO> list;
    private double averageRating;
    private long total;

    public BookReviewPageVO() {
    }

    public BookReviewPageVO(List<BookReviewVO> list, double averageRating, long total) {
        this.list = list;
        this.averageRating = averageRating;
        this.total = total;
    }

    public List<BookReviewVO> getList() {
        return list;
    }

    public void setList(List<BookReviewVO> list) {
        this.list = list;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public long getTotal() {
        return total;
    }

    public void setTotal(long total) {
        this.total = total;
    }
}
