package com.study.infrastructure.persistence;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Update;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface BorrowMapper {
        @Insert("INSERT INTO borrow_record (book_id, reader_id, borrow_days, borrow_date, return_date) " +
                        "VALUES (#{bookId}, #{readerId}, #{borrowDays}, NOW(), NULL)")
        @Options(useGeneratedKeys = true, keyProperty = "id")
        int insert(BorrowDO borrowDO);

        @Update("UPDATE borrow_record SET return_date = NOW() WHERE id = #{id} AND return_date IS NULL")
        int returnBookById(Long id);

        @Select("SELECT id, book_id AS bookId, reader_id AS readerId, borrow_days AS borrowDays, " +
                        "borrow_date AS borrowDate, return_date AS returnDate " +
                        "FROM borrow_record WHERE id = #{id}")
        BorrowDO findById(Long id);

        @Select("SELECT br.id, br.book_id AS bookId, b.title, r.name, br.borrow_date AS borrowDate, " +
                        "br.return_date AS returnDate, br.borrow_days AS borrowDays, " +
                        "(b.cover_image IS NOT NULL) AS hasCover " +
                        "FROM borrow_record br " +
                        "INNER JOIN book b ON br.book_id = b.id " +
                        "INNER JOIN reader r ON br.reader_id = r.id " +
                        "ORDER BY br.borrow_date DESC")
        List<BorrowRecordViewDO> findAllWithDetails();

        @Select("SELECT br.id, br.book_id AS bookId, b.title, r.name, br.borrow_date AS borrowDate, " +
                        "br.return_date AS returnDate, br.borrow_days AS borrowDays, " +
                        "(b.cover_image IS NOT NULL) AS hasCover " +
                        "FROM borrow_record br " +
                        "INNER JOIN book b ON br.book_id = b.id " +
                        "INNER JOIN reader r ON br.reader_id = r.id " +
                        "WHERE br.reader_id = #{readerId} " +
                        "ORDER BY br.borrow_date DESC")
        List<BorrowRecordViewDO> findByReaderIdWithDetails(Long readerId);

        @Select("SELECT COUNT(*) FROM borrow_record " +
                        "WHERE reader_id = #{readerId} AND book_id = #{bookId} AND return_date IS NULL")
        int countActiveBorrow(Long readerId, Long bookId);

        @Select("SELECT COUNT(*) FROM borrow_record " +
                        "WHERE book_id = #{bookId} AND return_date IS NULL")
        int countActiveBorrowByBookId(Long bookId);

        String BORROW_DETAIL_FROM = """
                FROM borrow_record br
                INNER JOIN book b ON br.book_id = b.id
                INNER JOIN reader r ON br.reader_id = r.id
                """;

        @Select("""
                <script>
                SELECT COUNT(*)
                """ + BORROW_DETAIL_FROM + """
                <where>
                  <if test="status == 'active'">
                    AND br.return_date IS NULL
                  </if>
                  <if test="status == 'returned'">
                    AND br.return_date IS NOT NULL
                  </if>
                  <if test="status == 'due_soon'">
                    AND br.return_date IS NULL
                    AND DATEDIFF(DATE_ADD(DATE(br.borrow_date), INTERVAL br.borrow_days DAY), CURDATE()) BETWEEN 1 AND 3
                  </if>
                  <if test="status == 'overdue'">
                    AND br.return_date IS NULL
                    AND DATEDIFF(DATE_ADD(DATE(br.borrow_date), INTERVAL br.borrow_days DAY), CURDATE()) &lt;= 0
                  </if>
                  <if test="keyword != null and keyword != ''">
                    AND (
                      b.title LIKE CONCAT('%', #{keyword}, '%')
                      OR r.name LIKE CONCAT('%', #{keyword}, '%')
                      OR CAST(br.id AS CHAR) LIKE CONCAT('%', #{keyword}, '%')
                    )
                  </if>
                </where>
                </script>
                """)
        long countAllWithDetails(@Param("status") String status, @Param("keyword") String keyword);

        @Select("""
                <script>
                SELECT br.id, br.book_id AS bookId, b.title, r.name, br.borrow_date AS borrowDate,
                       br.return_date AS returnDate, br.borrow_days AS borrowDays,
                       (b.cover_image IS NOT NULL) AS hasCover
                """ + BORROW_DETAIL_FROM + """
                <where>
                  <if test="status == 'active'">
                    AND br.return_date IS NULL
                  </if>
                  <if test="status == 'returned'">
                    AND br.return_date IS NOT NULL
                  </if>
                  <if test="status == 'due_soon'">
                    AND br.return_date IS NULL
                    AND DATEDIFF(DATE_ADD(DATE(br.borrow_date), INTERVAL br.borrow_days DAY), CURDATE()) BETWEEN 1 AND 3
                  </if>
                  <if test="status == 'overdue'">
                    AND br.return_date IS NULL
                    AND DATEDIFF(DATE_ADD(DATE(br.borrow_date), INTERVAL br.borrow_days DAY), CURDATE()) &lt;= 0
                  </if>
                  <if test="keyword != null and keyword != ''">
                    AND (
                      b.title LIKE CONCAT('%', #{keyword}, '%')
                      OR r.name LIKE CONCAT('%', #{keyword}, '%')
                      OR CAST(br.id AS CHAR) LIKE CONCAT('%', #{keyword}, '%')
                    )
                  </if>
                </where>
                <choose>
                  <when test="sort == 'dueAsc'">
                    ORDER BY (br.return_date IS NOT NULL) ASC,
                             DATE_ADD(DATE(br.borrow_date), INTERVAL br.borrow_days DAY) ASC,
                             br.borrow_date DESC
                  </when>
                  <otherwise>
                    ORDER BY br.borrow_date DESC
                  </otherwise>
                </choose>
                LIMIT #{offset}, #{size}
                </script>
                """)
        List<BorrowRecordViewDO> pageAllWithDetails(
                @Param("status") String status,
                @Param("keyword") String keyword,
                @Param("sort") String sort,
                @Param("offset") int offset,
                @Param("size") int size);

        @Select("SELECT COUNT(*) FROM borrow_record WHERE return_date IS NULL")
        long countActiveBorrows();

        @Select("""
                <script>
                SELECT COUNT(*)
                """ + BORROW_DETAIL_FROM + """
                <where>
                  AND br.reader_id = #{readerId}
                  <if test="status == 'active'">
                    AND br.return_date IS NULL
                  </if>
                  <if test="status == 'returned'">
                    AND br.return_date IS NOT NULL
                  </if>
                  <if test="keyword != null and keyword != ''">
                    AND (
                      b.title LIKE CONCAT('%', #{keyword}, '%')
                      OR CAST(br.id AS CHAR) LIKE CONCAT('%', #{keyword}, '%')
                    )
                  </if>
                </where>
                </script>
                """)
        long countByReaderId(
                @Param("readerId") Long readerId,
                @Param("status") String status,
                @Param("keyword") String keyword);

        @Select("""
                <script>
                SELECT br.id, br.book_id AS bookId, b.title, r.name, br.borrow_date AS borrowDate,
                       br.return_date AS returnDate, br.borrow_days AS borrowDays,
                       (b.cover_image IS NOT NULL) AS hasCover
                """ + BORROW_DETAIL_FROM + """
                <where>
                  AND br.reader_id = #{readerId}
                  <if test="status == 'active'">
                    AND br.return_date IS NULL
                  </if>
                  <if test="status == 'returned'">
                    AND br.return_date IS NOT NULL
                  </if>
                  <if test="keyword != null and keyword != ''">
                    AND (
                      b.title LIKE CONCAT('%', #{keyword}, '%')
                      OR CAST(br.id AS CHAR) LIKE CONCAT('%', #{keyword}, '%')
                    )
                  </if>
                </where>
                ORDER BY br.borrow_date DESC
                LIMIT #{offset}, #{size}
                </script>
                """)
        List<BorrowRecordViewDO> pageByReaderIdWithDetails(
                @Param("readerId") Long readerId,
                @Param("status") String status,
                @Param("keyword") String keyword,
                @Param("offset") int offset,
                @Param("size") int size);

        @Select("SELECT br.id, br.book_id AS bookId, b.title, r.name, br.borrow_date AS borrowDate, " +
                        "br.return_date AS returnDate, br.borrow_days AS borrowDays, " +
                        "(b.cover_image IS NOT NULL) AS hasCover " +
                        "FROM borrow_record br " +
                        "INNER JOIN book b ON br.book_id = b.id " +
                        "INNER JOIN reader r ON br.reader_id = r.id " +
                        "WHERE br.return_date IS NULL " +
                        "AND DATEDIFF(DATE_ADD(DATE(br.borrow_date), INTERVAL br.borrow_days DAY), CURDATE()) <= 3 " +
                        "ORDER BY DATE_ADD(DATE(br.borrow_date), INTERVAL br.borrow_days DAY) ASC")
        List<BorrowRecordViewDO> findDueOrOverdueWithDetails();

        @Select("SELECT COUNT(*) FROM borrow_record WHERE reader_id = #{readerId}")
        long countAllByReaderId(@Param("readerId") Long readerId);

        @Select("SELECT COUNT(*) FROM borrow_record WHERE reader_id = #{readerId} AND return_date IS NULL")
        long countActiveByReaderId(@Param("readerId") Long readerId);

        @Select("""
                SELECT COALESCE(c.name, '未分类') AS categoryName, COUNT(*) AS borrowCount
                FROM borrow_record br
                INNER JOIN book b ON br.book_id = b.id
                LEFT JOIN category c ON b.category_id = c.id
                WHERE br.reader_id = #{readerId}
                GROUP BY COALESCE(c.name, '未分类')
                ORDER BY borrowCount DESC
                LIMIT 1
                """)
        CategoryBorrowStatDO findTopCategoryByReaderId(@Param("readerId") Long readerId);
}
