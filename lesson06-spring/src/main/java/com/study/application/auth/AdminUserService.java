package com.study.application.auth;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.study.common.exception.BusinessException;
import com.study.common.web.PageResult;
import com.study.infrastructure.persistence.Reader;
import com.study.infrastructure.persistence.ReaderMapper;
import com.study.infrastructure.persistence.SysUser;
import com.study.infrastructure.persistence.UserMapper;
import com.study.application.audit.AuditLogService;
import com.study.security.LoginUser;
import com.study.security.SecurityUtils;
import com.study.presentation.auth.AdminUserPageVO;
import com.study.presentation.auth.AdminUserVO;

@Service
public class AdminUserService {
    private final UserMapper userMapper;
    private final ReaderMapper readerMapper;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    public AdminUserService(
            UserMapper userMapper,
            ReaderMapper readerMapper,
            PasswordEncoder passwordEncoder,
            AuditLogService auditLogService) {
        this.userMapper = userMapper;
        this.readerMapper = readerMapper;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
    }

    public AdminUserPageVO pageUsers(int page, int size) {
        int safePage = Math.max(page, 1);
        int safeSize = size > 0 ? Math.min(size, 100) : 10;
        long total = userMapper.countAll();
        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);
        if (totalPages > 0 && safePage > totalPages) {
            safePage = totalPages;
        }

        int offset = (safePage - 1) * safeSize;
        List<AdminUserVO> list = total == 0
                ? List.of()
                : userMapper.pageAll(offset, safeSize).stream()
                        .map(this::toVO)
                        .collect(Collectors.toList());

        return new AdminUserPageVO(list, total, safePage, safeSize, totalPages);
    }

    @Transactional
    public String createReaderUser(AdminCreateUserRequest request) {
        String username = request.getUsername().trim();
        if (userMapper.existsByUsername(username)) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "用户名已被占用");
        }

        Reader reader = new Reader();
        reader.setName(request.getName().trim());
        String phone = request.getPhone();
        reader.setPhone(phone == null || phone.isBlank() ? null : phone.trim());
        readerMapper.insert(reader);

        SysUser user = new SysUser();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("READER");
        user.setReaderId(reader.getId());
        user.setEnabled(true);
        userMapper.insert(user);

        return "读者账号创建成功：" + username;
    }

    public String updateUser(Long userId, AdminUpdateUserRequest request) {
        SysUser user = userMapper.findById(userId);
        if (user == null) {
            throw new BusinessException(404, HttpStatus.NOT_FOUND, "用户不存在");
        }
        if (request.getEnabled() == null) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "请指定 enabled 状态");
        }
        if ("ADMIN".equals(user.getRole()) && !request.getEnabled()) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "不能禁用管理员账号");
        }
        userMapper.updateEnabled(userId, request.getEnabled());
        return request.getEnabled() ? "账号已启用" : "账号已禁用";
    }

    public String resetPassword(Long userId, AdminResetPasswordRequest request) {
        SysUser user = userMapper.findById(userId);
        if (user == null) {
            throw new BusinessException(404, HttpStatus.NOT_FOUND, "用户不存在");
        }

        String encoded = passwordEncoder.encode(request.getNewPassword());
        userMapper.updatePassword(userId, encoded);
        LoginUser operator = SecurityUtils.currentUserOrNull();
        auditLogService.log(operator, "RESET_PASSWORD", "USER", userId,
                "重置用户 " + user.getUsername() + " 的密码");
        return "密码已重置";
    }

    private AdminUserVO toVO(SysUser user) {
        AdminUserVO vo = new AdminUserVO();
        vo.setId(user.getId());
        vo.setUsername(user.getUsername());
        vo.setRole(user.getRole());
        vo.setReaderId(user.getReaderId());
        vo.setEnabled(user.getEnabled() == null || user.getEnabled());

        if ("ADMIN".equals(user.getRole())) {
            vo.setDisplayName("管理员");
        } else if (user.getReaderId() != null) {
            Reader reader = readerMapper.findById(user.getReaderId());
            if (reader != null) {
                vo.setName(reader.getName());
                vo.setPhone(reader.getPhone());
                vo.setDisplayName(reader.getName());
            } else {
                vo.setDisplayName(user.getUsername());
            }
        } else {
            vo.setDisplayName(user.getUsername());
        }

        return vo;
    }
}
