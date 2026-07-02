-- 修复「启用库存功能之前」借书未扣库存导致的数据不一致
-- 规则：可借库存 = 10（默认总册数）- 当前未归还借阅数
-- 执行：mysql -uroot -p study_library < scripts/migration/005_repair_stock_from_borrows.sql

USE study_library;

UPDATE book b
LEFT JOIN (
    SELECT book_id, COUNT(*) AS active_cnt
    FROM borrow_record
    WHERE return_date IS NULL
    GROUP BY book_id
) br ON b.id = br.book_id
SET b.stock = GREATEST(0, 10 - COALESCE(br.active_cnt, 0));
