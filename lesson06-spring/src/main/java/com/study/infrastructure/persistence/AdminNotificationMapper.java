package com.study.infrastructure.persistence;

import java.util.List;

import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface AdminNotificationMapper {

    @Insert("""
            INSERT INTO admin_notification (type, review_id, title, summary)
            VALUES (#{type}, #{reviewId}, #{title}, #{summary})
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(AdminNotificationDO row);

    @Select("SELECT COUNT(*) FROM admin_notification WHERE read_at IS NULL")
    long countUnread();

    @Select("""
            SELECT id, type, review_id AS reviewId, title, summary,
                   DATE_FORMAT(read_at, '%Y-%m-%d %H:%i:%s') AS readAt,
                   DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS createdAt
            FROM admin_notification
            ORDER BY created_at DESC
            LIMIT #{offset}, #{size}
            """)
    List<AdminNotificationDO> pageAll(@Param("offset") int offset, @Param("size") int size);

    @Select("SELECT COUNT(*) FROM admin_notification")
    long countAll();

    @Select("""
            SELECT id, type, review_id AS reviewId, title, summary,
                   DATE_FORMAT(read_at, '%Y-%m-%d %H:%i:%s') AS readAt,
                   DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS createdAt
            FROM admin_notification
            WHERE id = #{id}
            """)
    AdminNotificationDO findById(Long id);

    @Update("UPDATE admin_notification SET read_at = NOW() WHERE id = #{id} AND read_at IS NULL")
    int markRead(Long id);

    @Update("UPDATE admin_notification SET read_at = NOW() WHERE review_id = #{reviewId} AND read_at IS NULL")
    int markReadByReviewId(Long reviewId);

    @Delete("DELETE FROM admin_notification WHERE review_id = #{reviewId}")
    int deleteByReviewId(Long reviewId);
}
