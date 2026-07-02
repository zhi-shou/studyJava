package com.study.presentation.category;

import com.study.infrastructure.persistence.Category;

public class CategoryVO {
    private Long id;
    private String name;
    private Integer sortOrder;

    public CategoryVO() {
    }

    public CategoryVO(Long id, String name, Integer sortOrder) {
        this.id = id;
        this.name = name;
        this.sortOrder = sortOrder;
    }

    public static CategoryVO from(Category category) {
        return new CategoryVO(category.getId(), category.getName(), category.getSortOrder());
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }
}
