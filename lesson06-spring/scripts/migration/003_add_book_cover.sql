USE study_library;

ALTER TABLE book
    ADD COLUMN cover_url VARCHAR(512) NULL COMMENT '封面图片 URL' AFTER author;

-- 可选：给已有书设默认封面（占位图）
UPDATE book
SET cover_url = CONCAT('https://picsum.photos/seed/', id, '/200/300')
WHERE cover_url IS NULL;