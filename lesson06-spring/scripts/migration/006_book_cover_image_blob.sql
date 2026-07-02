-- 封面改为数据库存储二进制（最大约 1MB，由应用层校验）
ALTER TABLE book
    ADD COLUMN cover_image MEDIUMBLOB NULL COMMENT '封面图片二进制' AFTER cover_url,
    ADD COLUMN cover_content_type VARCHAR(64) NULL COMMENT '封面 MIME 类型' AFTER cover_image;

ALTER TABLE book_deleted
    ADD COLUMN cover_image MEDIUMBLOB NULL COMMENT '封面图片二进制' AFTER cover_url,
    ADD COLUMN cover_content_type VARCHAR(64) NULL COMMENT '封面 MIME 类型' AFTER cover_image;
