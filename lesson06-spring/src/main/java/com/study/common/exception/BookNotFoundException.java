package com.study.common.exception;

public class BookNotFoundException extends RuntimeException {
    public BookNotFoundException(Long id) {
        super("找不到 id=" + id + " 的图书");
    }
}
