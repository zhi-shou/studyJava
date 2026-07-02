package com.study.infrastructure.persistence;

import java.util.List;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface UserMapper {

    @Select("SELECT id, username, password, role, enabled, reader_id AS readerId FROM sys_user WHERE username = #{username}")
    SysUser findByUsername(String username);

    @Select("SELECT id, username, password, role, enabled, reader_id AS readerId FROM sys_user WHERE id = #{id}")
    SysUser findById(Long id);

    @Select("SELECT COUNT(*) > 0 FROM sys_user WHERE username = #{username}")
    boolean existsByUsername(String username);

    @Insert("INSERT INTO sys_user (username, password, role, reader_id, enabled) VALUES (#{username}, #{password}, #{role}, #{readerId}, #{enabled})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(SysUser user);

    @Update("UPDATE sys_user SET password = #{password} WHERE id = #{id}")
    int updatePassword(@Param("id") Long id, @Param("password") String password);

    @Update("UPDATE sys_user SET enabled = #{enabled} WHERE id = #{id}")
    int updateEnabled(@Param("id") Long id, @Param("enabled") boolean enabled);

    @Select("SELECT u.id, u.username, u.password, u.role, u.enabled, u.reader_id AS readerId FROM sys_user u ORDER BY u.id DESC LIMIT #{limit} OFFSET #{offset}")
    List<SysUser> pageAll(@Param("offset") int offset, @Param("limit") int limit);

    @Select("SELECT COUNT(*) FROM sys_user")
    long countAll();
}
