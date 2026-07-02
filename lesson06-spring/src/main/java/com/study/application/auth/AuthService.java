package com.study.application.auth;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;

import com.study.security.JwtUtil;
import com.study.security.LoginUser;
import com.study.presentation.auth.LoginResponse;
import com.study.presentation.auth.RefreshTokenResponse;
import com.study.presentation.auth.UserProfileVO;
import com.study.infrastructure.persistence.Reader;
import com.study.infrastructure.persistence.ReaderMapper;
import com.study.infrastructure.persistence.UserMapper;
import com.study.infrastructure.persistence.SysUser;
import com.study.common.exception.BusinessException;

@Service
public class AuthService {
    private final UserMapper userMapper;
    private final ReaderMapper readerMapper;
    private final JwtUtil jwtUtil;
    private final RefreshTokenStore refreshTokenStore;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserMapper userMapper,
            ReaderMapper readerMapper,
            JwtUtil jwtUtil,
            RefreshTokenStore refreshTokenStore,
            PasswordEncoder passwordEncoder) {
        this.userMapper = userMapper;
        this.readerMapper = readerMapper;
        this.jwtUtil = jwtUtil;
        this.refreshTokenStore = refreshTokenStore;
        this.passwordEncoder = passwordEncoder;
    }

    public LoginResponse login(LoginRequest loginRequest) {
        if (loginRequest == null || loginRequest.getUsername() == null || loginRequest.getPassword() == null) {
            return null;
        }

        SysUser user = userMapper.findByUsername(loginRequest.getUsername());

        if (user == null) {
            return null;
        }

        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            return null;
        }

        if (Boolean.FALSE.equals(user.getEnabled())) {
            return null;
        }

        return buildLoginResponse(user);
    }

    @Transactional
    public LoginResponse register(RegisterRequest request) {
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

        user = userMapper.findById(user.getId());
        return buildLoginResponse(user);
    }

    public RefreshTokenResponse refreshAccessToken(String refreshToken) {
        RefreshTokenSession session = refreshTokenStore.find(refreshToken);
        if (session == null) {
            throw new BusinessException(401, HttpStatus.UNAUTHORIZED, "refresh token 无效或已过期");
        }

        String accessToken = jwtUtil.generateToken(
                session.getUserId(),
                session.getRole(),
                session.getReaderId());

        return new RefreshTokenResponse(accessToken, refreshToken);
    }

    public void logout(String refreshToken) {
        refreshTokenStore.revoke(refreshToken);
    }

    public UserProfileVO getCurrentProfile(LoginUser loginUser) {
        SysUser user = userMapper.findById(loginUser.getUserId());
        if (user == null) {
            throw new BusinessException(404, HttpStatus.NOT_FOUND, "用户不存在");
        }

        UserProfileVO vo = new UserProfileVO();
        vo.setUserId(user.getId());
        vo.setUsername(user.getUsername());
        vo.setRole(user.getRole());
        vo.setReaderId(user.getReaderId());
        vo.setDisplayName(resolveDisplayName(user));

        if (user.getReaderId() != null) {
            Reader reader = readerMapper.findById(user.getReaderId());
            if (reader != null) {
                vo.setName(reader.getName());
                vo.setPhone(reader.getPhone());
            }
        }

        return vo;
    }

    public String changePassword(LoginUser loginUser, ChangePasswordRequest request) {
        SysUser user = userMapper.findById(loginUser.getUserId());
        if (user == null) {
            throw new BusinessException(404, HttpStatus.NOT_FOUND, "用户不存在");
        }
        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "原密码不正确");
        }
        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "新密码不能与原密码相同");
        }

        String encoded = passwordEncoder.encode(request.getNewPassword());
        userMapper.updatePassword(user.getId(), encoded);
        return "密码修改成功";
    }

    public UserProfileVO updateProfile(LoginUser loginUser, UpdateProfileRequest request) {
        SysUser user = userMapper.findById(loginUser.getUserId());
        if (user == null) {
            throw new BusinessException(404, HttpStatus.NOT_FOUND, "用户不存在");
        }
        if (user.getReaderId() == null) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "当前账号无读者档案，无法修改资料");
        }

        String name = request.getName().trim();
        String phone = request.getPhone();
        String normalizedPhone = phone == null || phone.isBlank() ? null : phone.trim();

        readerMapper.update(user.getReaderId(), name, normalizedPhone);
        return getCurrentProfile(loginUser);
    }

    public String resetPasswordByPhoneSuffix(ForgotPasswordRequest request) {
        String username = request.getUsername().trim();
        SysUser user = userMapper.findByUsername(username);
        if (user == null) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "用户名或手机号后四位不正确");
        }
        if (user.getReaderId() == null) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "该账号无法自助重置密码，请联系管理员");
        }

        Reader reader = readerMapper.findById(user.getReaderId());
        if (reader == null || reader.getPhone() == null || reader.getPhone().length() < 4) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "该账号未绑定手机号，请联系管理员重置");
        }

        String suffix = reader.getPhone().substring(reader.getPhone().length() - 4);
        if (!suffix.equals(request.getPhoneSuffix())) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "用户名或手机号后四位不正确");
        }

        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new BusinessException(400, HttpStatus.BAD_REQUEST, "新密码不能与原密码相同");
        }

        userMapper.updatePassword(user.getId(), passwordEncoder.encode(request.getNewPassword()));
        return "密码重置成功，请使用新密码登录";
    }

    private LoginResponse buildLoginResponse(SysUser user) {
        String displayName = resolveDisplayName(user);
        String accessToken = jwtUtil.generateToken(
                user.getId(),
                user.getRole(),
                user.getReaderId());

        RefreshTokenSession session = new RefreshTokenSession(
                user.getId(),
                user.getUsername(),
                user.getRole(),
                user.getReaderId(),
                displayName);
        String refreshToken = refreshTokenStore.create(session);

        LoginResponse response = new LoginResponse(
                user.getId(),
                user.getUsername(),
                user.getRole(),
                user.getReaderId(),
                displayName);
        response.setToken(accessToken);
        response.setRefreshToken(refreshToken);
        return response;
    }

    private String resolveDisplayName(SysUser user) {
        if ("ADMIN".equals(user.getRole())) {
            return "管理员";
        }
        if (user.getReaderId() != null) {
            String readerName = readerMapper.findNameById(user.getReaderId());
            if (readerName != null && !readerName.isBlank()) {
                return readerName;
            }
        }
        return user.getUsername();
    }
}
