package com.study.application.book.dto;

import jakarta.validation.constraints.NotNull;

public class SetReviewHiddenRequest {
    @NotNull(message = "hidden 不能为空")
    private Boolean hidden;

    public Boolean getHidden() {
        return hidden;
    }

    public void setHidden(Boolean hidden) {
        this.hidden = hidden;
    }
}
