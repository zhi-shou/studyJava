-- 评论审核：public_visible=0 默认仅作者可见，管理员通过后全体读者可见
-- 执行：mysql -uroot -p study_library < scripts/migration/012_review_moderation.sql
-- 需先执行 011_book_review_hidden.sql

ALTER TABLE book_review
  ADD COLUMN public_visible TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1=已对全体读者展示' AFTER hidden;

UPDATE book_review SET public_visible = 1 WHERE hidden = 0;

CREATE TABLE IF NOT EXISTS admin_notification (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(32) NOT NULL,
  review_id BIGINT NOT NULL,
  title VARCHAR(128) NOT NULL,
  summary VARCHAR(512),
  read_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_admin_notification_review (review_id),
  KEY idx_admin_notification_unread (read_at, created_at DESC)
);
