package com.study.presentation.auth;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import com.study.application.auth.AuthService;
import com.study.application.borrow.BorrowApplicationService;
import com.study.application.auth.ChangePasswordRequest;
import com.study.application.auth.ForgotPasswordRequest;
import com.study.application.auth.RefreshTokenRequest;
import com.study.application.auth.RegisterRequest;
import com.study.application.auth.UpdateProfileRequest;
import com.study.common.exception.BusinessException;
import com.study.common.web.ApiResponse;
import com.study.application.auth.LoginRequest;
import com.study.presentation.auth.ReaderBorrowStatsVO;
import com.study.security.LoginUser;
import com.study.security.SecurityUtils;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;
    private final BorrowApplicationService borrowApplicationService;

    public AuthController(AuthService authService, BorrowApplicationService borrowApplicationService) {
        this.authService = authService;
        this.borrowApplicationService = borrowApplicationService;
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest loginRequest) {
        LoginResponse response = authService.login(loginRequest);
        if (response == null) {
            throw new BusinessException(401, HttpStatus.UNAUTHORIZED, "登录失败：用户名或密码错误");
        }
        return ApiResponse.success(response);
    }

    @PostMapping("/register")
    public ApiResponse<LoginResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ApiResponse.success(authService.register(request));
    }

    @PostMapping("/refresh")
    public ApiResponse<RefreshTokenResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        RefreshTokenResponse response = authService.refreshAccessToken(request.getRefreshToken());
        return ApiResponse.success(response);
    }

    @PostMapping("/logout")
    public ApiResponse<String> logout(@RequestBody(required = false) RefreshTokenRequest request) {
        if (request != null && request.getRefreshToken() != null) {
            authService.logout(request.getRefreshToken());
        }
        return ApiResponse.success("已退出登录");
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/me")
    public ApiResponse<UserProfileVO> me() {
        return ApiResponse.success(authService.getCurrentProfile(SecurityUtils.currentUser()));
    }

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/me/stats")
    public ApiResponse<ReaderBorrowStatsVO> myStats() {
        LoginUser user = SecurityUtils.currentUser();
        Long readerId = user.getReaderId();
        if (readerId == null) {
            throw new BusinessException(403, HttpStatus.FORBIDDEN, "当前账号无读者身份");
        }
        return ApiResponse.success(borrowApplicationService.getReaderStats(readerId));
    }

    @PreAuthorize("isAuthenticated()")
    @PutMapping("/password")
    public ApiResponse<String> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        return ApiResponse.success(authService.changePassword(SecurityUtils.currentUser(), request));
    }

    @PreAuthorize("isAuthenticated()")
    @PutMapping("/profile")
    public ApiResponse<UserProfileVO> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return ApiResponse.success(authService.updateProfile(SecurityUtils.currentUser(), request));
    }

    @PostMapping("/reset-password")
    public ApiResponse<String> resetPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return ApiResponse.success(authService.resetPasswordByPhoneSuffix(request));
    }
}
