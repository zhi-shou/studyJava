package com.study.infrastructure.persistence;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Update;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface BookMapper {

    String BOOK_SELECT = """
            SELECT b.id, b.title, b.author, b.isbn, b.publisher, b.category_id, b.stock, c.name AS category_name,
                   (b.cover_image IS NOT NULL) AS hasCover
            FROM book b
            LEFT JOIN category c ON b.category_id = c.id
            """;

    @Select(BOOK_SELECT + " WHERE b.id = #{id}")
    Book getBookById(Long id);

    @Select(BOOK_SELECT + " ORDER BY b.id ASC")
    List<Book> getAllBooks();

    @Select(BOOK_SELECT + " WHERE b.category_id = #{categoryId} ORDER BY b.id ASC")
    List<Book> getBooksByCategoryId(Long categoryId);

    @Insert("INSERT INTO book (id, title, author, isbn, publisher, category_id, cover_url, stock) VALUES (#{id}, #{title}, #{author}, #{isbn}, #{publisher}, #{categoryId}, #{coverUrl}, #{stock})")
    int insertBook(Book book);

    @Delete("DELETE FROM book WHERE id=#{id}")
    int deleteById(Long id);

    @Update("UPDATE book SET title = #{title}, author = #{author}, isbn = #{isbn}, publisher = #{publisher}, category_id = #{categoryId}, stock = #{stock} WHERE id = #{id}")
    int updateBook(Book book);

    @Select("SELECT id, cover_image AS coverImage, cover_content_type AS coverContentType FROM book WHERE id = #{id}")
    BookCover findCoverByBookId(Long id);

    @Update("UPDATE book SET cover_image = #{coverImage}, cover_content_type = #{coverContentType} WHERE id = #{id}")
    int updateCover(
            @Param("id") Long id,
            @Param("coverImage") byte[] coverImage,
            @Param("coverContentType") String coverContentType);

    @Update("UPDATE book SET stock = stock - 1 WHERE id = #{id} AND stock > 0")
    int decreaseStock(Long id);

    @Update("UPDATE book SET stock = stock + 1 WHERE id = #{id}")
    int increaseStock(Long id);

    @Select("SELECT COALESCE(MAX(id), 0) FROM book")
    long getMaxId();

    @Select("""
            <script>
            SELECT COUNT(*)
            FROM book b
            LEFT JOIN category c ON b.category_id = c.id
            <where>
              <if test="categoryId != null">
                AND b.category_id = #{categoryId}
              </if>
              <if test="keyword != null and keyword != ''">
                AND (
                  b.title LIKE CONCAT('%', #{keyword}, '%')
                  OR b.author LIKE CONCAT('%', #{keyword}, '%')
                  OR CAST(b.id AS CHAR) LIKE CONCAT('%', #{keyword}, '%')
                  OR c.name LIKE CONCAT('%', #{keyword}, '%')
                  OR b.isbn LIKE CONCAT('%', #{keyword}, '%')
                  OR b.publisher LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
              <if test="lowStock != null and lowStock">
                AND b.stock &lt;= #{stockMax}
              </if>
            </where>
            </script>
            """)
    long countBooks(
            @Param("categoryId") Long categoryId,
            @Param("keyword") String keyword,
            @Param("lowStock") Boolean lowStock,
            @Param("stockMax") int stockMax);

    @Select("""
            <script>
            """ + BOOK_SELECT + """
            <where>
              <if test="categoryId != null">
                AND b.category_id = #{categoryId}
              </if>
              <if test="keyword != null and keyword != ''">
                AND (
                  b.title LIKE CONCAT('%', #{keyword}, '%')
                  OR b.author LIKE CONCAT('%', #{keyword}, '%')
                  OR CAST(b.id AS CHAR) LIKE CONCAT('%', #{keyword}, '%')
                  OR c.name LIKE CONCAT('%', #{keyword}, '%')
                  OR b.isbn LIKE CONCAT('%', #{keyword}, '%')
                  OR b.publisher LIKE CONCAT('%', #{keyword}, '%')
                )
              </if>
              <if test="lowStock != null and lowStock">
                AND b.stock &lt;= #{stockMax}
              </if>
            </where>
            ORDER BY
            <choose>
              <when test="lowStock != null and lowStock">
                b.stock ASC, b.id ASC
              </when>
              <otherwise>
                b.id ASC
              </otherwise>
            </choose>
            LIMIT #{offset}, #{size}
            </script>
            """)
    List<Book> pageBooks(
            @Param("categoryId") Long categoryId,
            @Param("keyword") String keyword,
            @Param("lowStock") Boolean lowStock,
            @Param("stockMax") int stockMax,
            @Param("offset") int offset,
            @Param("size") int size);
}
