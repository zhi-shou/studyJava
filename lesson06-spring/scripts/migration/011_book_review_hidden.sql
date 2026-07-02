-- 评论隐藏标记：hidden=1 时读者端列表不展示
-- 执行：mysql -uroot -p study_library < scripts/migration/011_book_review_hidden.sql

ALTER TABLE book_review
  ADD COLUMN hidden TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1=管理员已隐藏' AFTER content;

UPDATE book_review SET hidden = 0 WHERE hidden IS NULL;
