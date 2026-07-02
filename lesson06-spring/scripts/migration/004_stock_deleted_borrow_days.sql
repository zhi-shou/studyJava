-- 图书库存 + 删除归档表 + 借阅天数
-- 执行：mysql -uroot -p study_library < scripts/migration/004_stock_deleted_borrow_days.sql

USE study_library;

-- 1. 图书库存，默认 10
ALTER TABLE book
    ADD COLUMN stock INT NOT NULL DEFAULT 10 COMMENT '可借库存' AFTER cover_url;

UPDATE book SET stock = 10 WHERE stock IS NULL OR stock < 0;

-- 2. 已删除图书归档表（可恢复）
CREATE TABLE IF NOT EXISTS book_deleted (
    id           BIGINT       NOT NULL COMMENT '原图书 id',
    title        VARCHAR(255) NOT NULL,
    author       VARCHAR(255) NOT NULL,
    category_id  BIGINT       NULL,
    cover_url    VARCHAR(512) NULL,
    stock        INT          NOT NULL DEFAULT 0,
    deleted_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_book_deleted_at (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. 借阅记录增加借阅天数
ALTER TABLE borrow_record
    ADD COLUMN borrow_days INT NOT NULL DEFAULT 30 COMMENT '借阅天数' AFTER reader_id;

UPDATE borrow_record SET borrow_days = 30 WHERE borrow_days IS NULL OR borrow_days <= 0;
