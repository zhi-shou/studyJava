package com.study.presentation.auth;

public class ReaderBorrowStatsVO {
    private long totalBorrows;
    private long activeBorrows;
    private String favoriteCategoryName;
    private long favoriteCategoryBorrowCount;

    public long getTotalBorrows() {
        return totalBorrows;
    }

    public void setTotalBorrows(long totalBorrows) {
        this.totalBorrows = totalBorrows;
    }

    public long getActiveBorrows() {
        return activeBorrows;
    }

    public void setActiveBorrows(long activeBorrows) {
        this.activeBorrows = activeBorrows;
    }

    public String getFavoriteCategoryName() {
        return favoriteCategoryName;
    }

    public void setFavoriteCategoryName(String favoriteCategoryName) {
        this.favoriteCategoryName = favoriteCategoryName;
    }

    public long getFavoriteCategoryBorrowCount() {
        return favoriteCategoryBorrowCount;
    }

    public void setFavoriteCategoryBorrowCount(long favoriteCategoryBorrowCount) {
        this.favoriteCategoryBorrowCount = favoriteCategoryBorrowCount;
    }
}
