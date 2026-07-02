-- 用户启用状态
-- 执行：mysql -uroot -p study_library < scripts/migration/007_sys_user_enabled.sql

USE study_library;

ALTER TABLE sys_user
    ADD COLUMN enabled TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用' AFTER role;

UPDATE sys_user SET enabled = 1 WHERE enabled IS NULL;
