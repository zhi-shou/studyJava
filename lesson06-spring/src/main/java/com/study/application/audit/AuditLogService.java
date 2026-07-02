package com.study.application.audit;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.study.common.web.PageResult;
import com.study.infrastructure.persistence.AuditLogDO;
import com.study.infrastructure.persistence.AuditLogMapper;
import com.study.infrastructure.persistence.SysUser;
import com.study.infrastructure.persistence.UserMapper;
import com.study.presentation.audit.AuditLogVO;
import com.study.security.LoginUser;

@Service
public class AuditLogService {

    private final AuditLogMapper auditLogMapper;
    private final UserMapper userMapper;

    public AuditLogService(AuditLogMapper auditLogMapper, UserMapper userMapper) {
        this.auditLogMapper = auditLogMapper;
        this.userMapper = userMapper;
    }

    public void log(LoginUser user, String action, String targetType, Long targetId, String detail) {
        if (user == null) {
            return;
        }
        String username = resolveUsername(user.getUserId());
        AuditLogDO row = new AuditLogDO();
        row.setUserId(user.getUserId());
        row.setUsername(username);
        row.setAction(action);
        row.setTargetType(targetType);
        row.setTargetId(targetId);
        row.setDetail(detail);
        auditLogMapper.insert(row);
    }

    public PageResult<AuditLogVO> pageLogs(int page, int size, String keyword) {
        int safePage = Math.max(page, 1);
        int safeSize = size > 0 ? Math.min(size, 100) : 10;
        String kw = keyword != null && !keyword.isBlank() ? keyword.trim() : null;

        long total = auditLogMapper.countAll(kw);
        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);
        if (totalPages > 0 && safePage > totalPages) {
            safePage = totalPages;
        }

        int offset = (safePage - 1) * safeSize;
        List<AuditLogVO> list = total == 0
                ? List.of()
                : auditLogMapper.pageAll(kw, offset, safeSize).stream()
                        .map(this::toVO)
                        .collect(Collectors.toList());
        return new PageResult<>(list, total, safePage, safeSize, totalPages);
    }

    private AuditLogVO toVO(AuditLogDO row) {
        AuditLogVO vo = new AuditLogVO();
        vo.setId(row.getId());
        vo.setUserId(row.getUserId());
        vo.setUsername(row.getUsername());
        vo.setAction(row.getAction());
        vo.setTargetType(row.getTargetType());
        vo.setTargetId(row.getTargetId());
        vo.setDetail(row.getDetail());
        vo.setCreatedAt(row.getCreatedAt());
        return vo;
    }

    private String resolveUsername(Long userId) {
        SysUser sysUser = userMapper.findById(userId);
        return sysUser != null ? sysUser.getUsername() : "user-" + userId;
    }
}
