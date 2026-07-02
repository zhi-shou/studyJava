package com.study.presentation.borrow;

import com.study.common.web.PageResult;

import java.util.List;

/** 全部借阅分页结果，额外返回当前在借总数 */
public class BorrowPageVO {
    private List<BorrowVO> list;
    private long total;
    private int page;
    private int size;
    private int totalPages;
    private long activeTotal;

    public BorrowPageVO() {
    }

    public BorrowPageVO(PageResult<BorrowVO> page, long activeTotal) {
        this.list = page.getList();
        this.total = page.getTotal();
        this.page = page.getPage();
        this.size = page.getSize();
        this.totalPages = page.getTotalPages();
        this.activeTotal = activeTotal;
    }

    public BorrowPageVO(List<BorrowVO> list, long total, int page, int size, int totalPages, long activeTotal) {
        this.list = list;
        this.total = total;
        this.page = page;
        this.size = size;
        this.totalPages = totalPages;
        this.activeTotal = activeTotal;
    }

    public List<BorrowVO> getList() {
        return list;
    }

    public void setList(List<BorrowVO> list) {
        this.list = list;
    }

    public long getTotal() {
        return total;
    }

    public void setTotal(long total) {
        this.total = total;
    }

    public int getPage() {
        return page;
    }

    public void setPage(int page) {
        this.page = page;
    }

    public int getSize() {
        return size;
    }

    public void setSize(int size) {
        this.size = size;
    }

    public int getTotalPages() {
        return totalPages;
    }

    public void setTotalPages(int totalPages) {
        this.totalPages = totalPages;
    }

    public long getActiveTotal() {
        return activeTotal;
    }

    public void setActiveTotal(long activeTotal) {
        this.activeTotal = activeTotal;
    }
}
