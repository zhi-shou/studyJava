package com.study.application.category;

import com.study.common.exception.BusinessException;
import com.study.infrastructure.persistence.Category;
import com.study.infrastructure.persistence.CategoryMapper;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    public static final String DEFAULT_CATEGORY_NAME = "未分类";

    private final CategoryMapper categoryMapper;

    public CategoryService(CategoryMapper categoryMapper) {
        this.categoryMapper = categoryMapper;
    }

    @Cacheable(value = "categories", key = "'all'", sync = true)
    public List<Category> getAllCategories() {
        return categoryMapper.findAll();
    }

    public Category getCategoryById(Long id) {
        Category category = categoryMapper.findById(id);
        if (category == null) {
            throw new BusinessException(404, HttpStatus.NOT_FOUND, "找不到 id=" + id + " 的分类");
        }
        return category;
    }

    public Category getDefaultCategory() {
        Category category = categoryMapper.findByName(DEFAULT_CATEGORY_NAME);
        if (category == null) {
            throw new BusinessException(500, HttpStatus.INTERNAL_SERVER_ERROR, "默认分类「未分类」不存在，请先执行数据库迁移");
        }
        return category;
    }

    public void validateCategoryId(Long categoryId) {
        if (categoryId == null) {
            return;
        }
        getCategoryById(categoryId);
    }

    @CacheEvict(value = "categories", allEntries = true)
    public String createCategory(CategoryCreateDTO dto) {
        if (categoryMapper.findByName(dto.getName()) != null) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "分类名称已存在：" + dto.getName());
        }
        Category category = new Category();
        category.setName(dto.getName());
        category.setSortOrder(dto.getSortOrder());
        categoryMapper.insert(category);
        return "添加成功：" + dto.getName();
    }

    @CacheEvict(value = "categories", allEntries = true)
    public String updateCategory(Long id, CategoryUpdateDTO dto) {
        Category existing = getCategoryById(id);
        Category sameName = categoryMapper.findByName(dto.getName());
        if (sameName != null && !sameName.getId().equals(id)) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "分类名称已存在：" + dto.getName());
        }
        existing.setName(dto.getName());
        existing.setSortOrder(dto.getSortOrder());
        categoryMapper.update(existing);
        return "更新成功：" + dto.getName();
    }

    @CacheEvict(value = {"categories", "books"}, allEntries = true)
    public String deleteCategory(Long id) {
        Category category = getCategoryById(id);
        if (DEFAULT_CATEGORY_NAME.equals(category.getName())) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "默认分类「未分类」不能删除");
        }
        Category defaultCategory = getDefaultCategory();
        categoryMapper.reassignBooks(id, defaultCategory.getId());
        categoryMapper.deleteById(id);
        return "删除成功：" + category.getName();
    }
}
