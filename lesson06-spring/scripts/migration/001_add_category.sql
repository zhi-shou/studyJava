-- 图书分类：category 表 + book.category_id
-- 在 study_library 库执行：mysql -uroot -p study_library < scripts/migration/001_add_category.sql

USE study_library;

CREATE TABLE IF NOT EXISTS category (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(64) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uk_category_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO category (name, sort_order) VALUES
    ('文学', 1),
    ('科技', 2),
    ('历史', 3),
    ('未分类', 99)
ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order);

ALTER TABLE book
    ADD COLUMN category_id BIGINT NULL AFTER author;

UPDATE book
SET category_id = (SELECT id FROM category WHERE name = '未分类' LIMIT 1)
WHERE category_id IS NULL;

ALTER TABLE book
    ADD CONSTRAINT fk_book_category
        FOREIGN KEY (category_id) REFERENCES category (id);
