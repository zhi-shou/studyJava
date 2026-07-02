package com.study.infrastructure.persistence;

import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface BookDeletedMapper {

    @Insert("""
            INSERT INTO book_deleted (id, title, author, category_id, cover_url, cover_image, cover_content_type, stock, deleted_at)
            VALUES (#{id}, #{title}, #{author}, #{categoryId}, #{coverUrl}, #{coverImage}, #{coverContentType}, #{stock}, NOW())
            """)
    int insert(BookDeleted bookDeleted);

    @Select("""
            SELECT id, title, author, category_id AS categoryId, cover_url AS coverUrl,
                   cover_image AS coverImage, cover_content_type AS coverContentType,
                   stock, deleted_at AS deletedAt
            FROM book_deleted WHERE id = #{id}
            """)
    BookDeleted findById(Long id);

    @Select("""
            SELECT id, title, author, category_id AS categoryId, cover_url AS coverUrl,
                   (cover_image IS NOT NULL) AS hasCover,
                   stock, deleted_at AS deletedAt
            FROM book_deleted ORDER BY deleted_at DESC
            """)
    List<BookDeleted> findAll();

    @Delete("DELETE FROM book_deleted WHERE id = #{id}")
    int deleteById(Long id);

    @Select("SELECT id, cover_image AS coverImage, cover_content_type AS coverContentType FROM book_deleted WHERE id = #{id}")
    BookCover findCoverByBookId(Long id);

    @Select("SELECT COALESCE(MAX(id), 0) FROM book_deleted")
    long getMaxId();

    @Select("""
            <script>
            SELECT COUNT(*)
            FROM book_deleted
            <where>
              <if test="keyword != null and keyword != ''">
                AND (
                  title LIKE CONCAT('%', #{keyword}, '%')
                  OR author LIKE CONCAT('%', #{keyword}, '%')
                  OR CAST(id AS CHAR) LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            </where>
            </script>
            """)
    long countDeleted(@Param("keyword") String keyword);

    @Select("""
            <script>
            SELECT id, title, author, category_id AS categoryId, cover_url AS coverUrl,
                   (cover_image IS NOT NULL) AS hasCover,
                   stock, deleted_at AS deletedAt
            FROM book_deleted
            <where>
              <if test="keyword != null and keyword != ''">
                AND (
                  title LIKE CONCAT('%', #{keyword}, '%')
                  OR author LIKE CONCAT('%', #{keyword}, '%')
                  OR CAST(id AS CHAR) LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
            </where>
            ORDER BY deleted_at DESC
            LIMIT #{offset}, #{size}
            </script>
            """)
    List<BookDeleted> pageDeleted(
            @Param("keyword") String keyword,
            @Param("offset") int offset,
            @Param("size") int size);
}
