package com.study.presentation.auth;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.study.application.auth.AdminCreateUserRequest;
import com.study.application.auth.AdminResetPasswordRequest;
import com.study.application.auth.AdminUpdateUserRequest;
import com.study.application.auth.AdminUserService;
import com.study.common.web.ApiResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping("/page")
    public ApiResponse<AdminUserPageVO> pageUsers(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ApiResponse.success(adminUserService.pageUsers(page, size));
    }

    @PostMapping
    public ApiResponse<String> createUser(@Valid @RequestBody AdminCreateUserRequest request) {
        return ApiResponse.success(adminUserService.createReaderUser(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<String> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateUserRequest request) {
        return ApiResponse.success(adminUserService.updateUser(id, request));
    }

    @PostMapping("/{id}/reset-password")
    public ApiResponse<String> resetPassword(
            @PathVariable Long id,
            @Valid @RequestBody AdminResetPasswordRequest request) {
        return ApiResponse.success(adminUserService.resetPassword(id, request));
    }
}
