package com.study.infrastructure.persistence;

import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface BookReviewMapper {

    @Select("""
            SELECT br.id, br.book_id AS bookId, br.reader_id AS readerId, br.rating, br.content,
                   br.hidden, br.public_visible AS publicVisible,
                   DATE_FORMAT(br.created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
                   r.name AS readerName
            FROM book_review br
            INNER JOIN reader r ON br.reader_id = r.id
            WHERE br.book_id = #{bookId} AND br.public_visible = 1 AND br.hidden = 0
            ORDER BY br.created_at DESC
            LIMIT #{limit}
            """)
    List<BookReviewDO> findPublicByBookId(@Param("bookId") Long bookId, @Param("limit") int limit);

    @Select("""
            SELECT br.id, br.book_id AS bookId, br.reader_id AS readerId, br.rating, br.content,
                   br.hidden, br.public_visible AS publicVisible,
                   DATE_FORMAT(br.created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
                   r.name AS readerName
            FROM book_review br
            INNER JOIN reader r ON br.reader_id = r.id
            WHERE br.book_id = #{bookId} AND br.reader_id = #{readerId}
            """)
    BookReviewDO findByBookIdAndReaderId(@Param("bookId") Long bookId, @Param("readerId") Long readerId);

    @Select("""
            SELECT br.id, br.book_id AS bookId, br.reader_id AS readerId, br.rating, br.content,
                   br.hidden, br.public_visible AS publicVisible,
                   DATE_FORMAT(br.created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
                   r.name AS readerName, b.title AS bookTitle
            FROM book_review br
            INNER JOIN reader r ON br.reader_id = r.id
            INNER JOIN book b ON br.book_id = b.id
            WHERE br.id = #{id}
            """)
    BookReviewDO findById(Long id);

    @Select("""
            SELECT ROUND(AVG(rating), 1) FROM book_review
            WHERE book_id = #{bookId} AND public_visible = 1 AND hidden = 0
            """)
    Double averagePublicRatingByBookId(Long bookId);

    @Select("""
            SELECT COUNT(*) FROM book_review
            WHERE book_id = #{bookId} AND public_visible = 1 AND hidden = 0
            """)
    long countPublicByBookId(Long bookId);

    @Select("""
            <script>
            SELECT COUNT(*)
            FROM book_review br
            INNER JOIN reader r ON br.reader_id = r.id
            INNER JOIN book b ON br.book_id = b.id
            <where>
              <if test="keyword != null and keyword != ''">
                AND (
                  b.title LIKE CONCAT('%', #{keyword}, '%')
                  OR r.name LIKE CONCAT('%', #{keyword}, '%')
                  OR br.content LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
              <if test="visibility == 'pending'">
                AND br.public_visible = 0 AND br.hidden = 0
              </if>
              <if test="visibility == 'visible'">
                AND br.public_visible = 1 AND br.hidden = 0
              </if>
              <if test="visibility == 'hidden'">
                AND br.hidden = 1
              </if>
            </where>
            </script>
            """)
    long countForAdmin(@Param("keyword") String keyword, @Param("visibility") String visibility);

    @Select("""
            <script>
            SELECT br.id, br.book_id AS bookId, br.reader_id AS readerId, br.rating, br.content,
                   br.hidden, br.public_visible AS publicVisible,
                   DATE_FORMAT(br.created_at, '%Y-%m-%d %H:%i:%s') AS createdAt,
                   r.name AS readerName, b.title AS bookTitle
            FROM book_review br
            INNER JOIN reader r ON br.reader_id = r.id
            INNER JOIN book b ON br.book_id = b.id
            <where>
              <if test="keyword != null and keyword != ''">
                AND (
                  b.title LIKE CONCAT('%', #{keyword}, '%')
                  OR r.name LIKE CONCAT('%', #{keyword}, '%')
                  OR br.content LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
              <if test="visibility == 'pending'">
                AND br.public_visible = 0 AND br.hidden = 0
              </if>
              <if test="visibility == 'visible'">
                AND br.public_visible = 1 AND br.hidden = 0
              </if>
              <if test="visibility == 'hidden'">
                AND br.hidden = 1
              </if>
            </where>
            ORDER BY br.created_at DESC
            LIMIT #{offset}, #{size}
            </script>
            """)
    List<BookReviewDO> pageForAdmin(
            @Param("keyword") String keyword,
            @Param("visibility") String visibility,
            @Param("offset") int offset,
            @Param("size") int size);

    @Insert("""
            INSERT INTO book_review (book_id, reader_id, rating, content, public_visible, hidden)
            VALUES (#{bookId}, #{readerId}, #{rating}, #{content}, 0, 0)
            """)
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(BookReviewDO review);

    @Update("""
            UPDATE book_review
            SET rating = #{rating}, content = #{content}, public_visible = 0, hidden = 0
            WHERE book_id = #{bookId} AND reader_id = #{readerId}
            """)
    int updateByBookIdAndReaderId(BookReviewDO review);

    @Update("UPDATE book_review SET public_visible = 1, hidden = 0 WHERE id = #{id}")
    int approveById(Long id);

    @Update("UPDATE book_review SET hidden = #{hidden} WHERE id = #{id}")
    int updateHidden(@Param("id") Long id, @Param("hidden") boolean hidden);

    @Delete("DELETE FROM book_review WHERE id = #{id}")
    int deleteById(Long id);
}
