package com.study.presentation.category;

import com.study.application.category.CategoryCreateDTO;
import com.study.application.category.CategoryService;
import com.study.application.category.CategoryUpdateDTO;
import com.study.common.web.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping("/categories")
    public ApiResponse<List<CategoryVO>> getAllCategories() {
        List<CategoryVO> categories = categoryService.getAllCategories().stream()
                .map(CategoryVO::from)
                .collect(Collectors.toList());
        return ApiResponse.success(categories);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/category")
    public ApiResponse<String> createCategory(@Valid @RequestBody CategoryCreateDTO dto) {
        return ApiResponse.success(categoryService.createCategory(dto));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/category/{id}")
    public ApiResponse<String> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryUpdateDTO dto
    ) {
        return ApiResponse.success(categoryService.updateCategory(id, dto));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/category/{id}")
    public ApiResponse<String> deleteCategory(@PathVariable Long id) {
        return ApiResponse.success(categoryService.deleteCategory(id));
    }
}
