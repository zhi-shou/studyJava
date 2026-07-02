package com.study.infrastructure.persistence;

import java.util.List;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface AuditLogMapper {

    @Insert("INSERT INTO audit_log (user_id, username, action, target_type, target_id, detail) " +
            "VALUES (#{userId}, #{username}, #{action}, #{targetType}, #{targetId}, #{detail})")
    int insert(AuditLogDO log);

    @Select("""
            <script>
            SELECT COUNT(*) FROM audit_log
            <where>
              <if test="keyword != null and keyword != ''">
                AND (
                  username LIKE CONCAT('%', #{keyword}, '%')
                  OR action LIKE CONCAT('%', #{keyword}, '%')
                  OR detail LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            </where>
            </script>
            """)
    long countAll(@Param("keyword") String keyword);

    @Select("""
            <script>
            SELECT id, user_id AS userId, username, action, target_type AS targetType,
                   target_id AS targetId, detail,
                   DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS createdAt
            FROM audit_log
            <where>
              <if test="keyword != null and keyword != ''">
                AND (
                  username LIKE CONCAT('%', #{keyword}, '%')
                  OR action LIKE CONCAT('%', #{keyword}, '%')
                  OR detail LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            </where>
            ORDER BY created_at DESC
            LIMIT #{offset}, #{size}
            </script>
            """)
    List<AuditLogDO> pageAll(@Param("keyword") String keyword, @Param("offset") int offset, @Param("size") int size);
}
