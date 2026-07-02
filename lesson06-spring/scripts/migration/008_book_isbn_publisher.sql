-- 图书 ISBN / 出版社
-- 执行：mysql -uroot -p study_library < scripts/migration/008_book_isbn_publisher.sql

USE study_library;

ALTER TABLE book
    ADD COLUMN isbn VARCHAR(20) NULL COMMENT 'ISBN' AFTER author,
    ADD COLUMN publisher VARCHAR(100) NULL COMMENT '出版社' AFTER isbn;
