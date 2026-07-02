package com.study.presentation.auth;

import java.util.List;

import com.study.common.web.PageResult;

public class AdminUserPageVO extends PageResult<AdminUserVO> {
    public AdminUserPageVO(List<AdminUserVO> list, long total, int page, int size, int totalPages) {
        super(list, total, page, size, totalPages);
    }
}
