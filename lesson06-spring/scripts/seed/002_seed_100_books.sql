-- 向 book 表插入 100 本示例图书（id: 1001～1100）
-- 前置：已执行 scripts/migration/001_add_category.sql，且存在分类：文学 / 科技 / 历史 / 未分类
-- 执行：mysql -uroot -p study_library < scripts/seed/002_seed_100_books.sql

USE study_library;

SET @cat_literature = (SELECT id FROM category WHERE name = '文学' LIMIT 1);
SET @cat_tech       = (SELECT id FROM category WHERE name = '科技' LIMIT 1);
SET @cat_history    = (SELECT id FROM category WHERE name = '历史' LIMIT 1);
SET @cat_other      = (SELECT id FROM category WHERE name = '未分类' LIMIT 1);

-- 若分类未初始化则中止（避免 category_id 为 NULL）
SELECT
    @cat_literature AS cat_literature,
    @cat_tech AS cat_tech,
    @cat_history AS cat_history,
    @cat_other AS cat_other;

INSERT INTO book (id, title, author, category_id) VALUES
-- ========== 文学（40 本）category_id = 文学 ==========
(1001, '红楼梦', '曹雪芹', @cat_literature),
(1002, '西游记', '吴承恩', @cat_literature),
(1003, '水浒传', '施耐庵', @cat_literature),
(1004, '三国演义', '罗贯中', @cat_literature),
(1005, '聊斋志异', '蒲松龄', @cat_literature),
(1006, '儒林外史', '吴敬梓', @cat_literature),
(1007, '镜花缘', '李汝珍', @cat_literature),
(1008, '封神演义', '许仲琳', @cat_literature),
(1009, '东周列国志', '冯梦龙', @cat_literature),
(1010, '三言二拍', '冯梦龙', @cat_literature),
(1011, '围城', '钱钟书', @cat_literature),
(1012, '活着', '余华', @cat_literature),
(1013, '平凡的世界', '路遥', @cat_literature),
(1014, '白鹿原', '陈忠实', @cat_literature),
(1015, '边城', '沈从文', @cat_literature),
(1016, '骆驼祥子', '老舍', @cat_literature),
(1017, '茶馆', '老舍', @cat_literature),
(1018, '家', '巴金', @cat_literature),
(1019, '子夜', '茅盾', @cat_literature),
(1020, '呐喊', '鲁迅', @cat_literature),
(1021, '彷徨', '鲁迅', @cat_literature),
(1022, '朝花夕拾', '鲁迅', @cat_literature),
(1023, '倾城之恋', '张爱玲', @cat_literature),
(1024, '半生缘', '张爱玲', @cat_literature),
(1025, '金锁记', '张爱玲', @cat_literature),
(1026, '撒哈拉的故事', '三毛', @cat_literature),
(1027, '梦里花落知多少', '三毛', @cat_literature),
(1028, '挪威的森林', '村上春树', @cat_literature),
(1029, '百年孤独', '加西亚·马尔克斯', @cat_literature),
(1030, '霍乱时期的爱情', '加西亚·马尔克斯', @cat_literature),
(1031, '小王子', '圣-埃克苏佩里', @cat_literature),
(1032, '老人与海', '海明威', @cat_literature),
(1033, '傲慢与偏见', '简·奥斯汀', @cat_literature),
(1034, '简·爱', '夏洛蒂·勃朗特', @cat_literature),
(1035, '战争与和平', '列夫·托尔斯泰', @cat_literature),
(1036, '安娜·卡列尼娜', '列夫·托尔斯泰', @cat_literature),
(1037, '罪与罚', '陀思妥耶夫斯基', @cat_literature),
(1038, '卡拉马佐夫兄弟', '陀思妥耶夫斯基', @cat_literature),
(1039, '飘', '玛格丽特·米切尔', @cat_literature),
(1040, '追风筝的人', '卡勒德·胡赛尼', @cat_literature),

-- ========== 科技（30 本）category_id = 科技 ==========
(1041, '代码大全', '史蒂夫·麦康奈尔', @cat_tech),
(1042, '人月神话', '弗雷德里克·布鲁克斯', @cat_tech),
(1043, '重构', '马丁·福勒', @cat_tech),
(1044, '设计模式', 'GoF', @cat_tech),
(1045, '深入理解计算机系统', 'Randal E. Bryant', @cat_tech),
(1046, '算法导论', 'Thomas H. Cormen', @cat_tech),
(1047, 'Java编程思想', 'Bruce Eckel', @cat_tech),
(1048, 'Effective Java', 'Joshua Bloch', @cat_tech),
(1049, 'Spring实战', 'Craig Walls', @cat_tech),
(1050, 'MySQL必知必会', 'Ben Forta', @cat_tech),
(1051, 'Redis设计与实现', '黄健宏', @cat_tech),
(1052, 'Kafka权威指南', 'Neha Narkhede', @cat_tech),
(1053, '微服务设计', 'Sam Newman', @cat_tech),
(1054, '领域驱动设计', 'Eric Evans', @cat_tech),
(1055, 'Clean Code', 'Robert C. Martin', @cat_tech),
(1056, 'Clean Architecture', 'Robert C. Martin', @cat_tech),
(1057, '程序员修炼之道', 'Andrew Hunt', @cat_tech),
(1058, 'HTTP权威指南', 'David Gourley', @cat_tech),
(1059, '图解HTTP', '上野宣', @cat_tech),
(1060, 'Java并发编程实战', 'Brian Goetz', @cat_tech),
(1061, '数据结构与算法分析', 'Mark Allen Weiss', @cat_tech),
(1062, '计算机网络', '谢希仁', @cat_tech),
(1063, '操作系统概念', 'Abraham Silberschatz', @cat_tech),
(1064, '人工智能：一种现代方法', 'Stuart Russell', @cat_tech),
(1065, '深度学习', 'Ian Goodfellow', @cat_tech),
(1066, '时间简史', '史蒂芬·霍金', @cat_tech),
(1067, '上帝掷骰子吗', '曹天元', @cat_tech),
(1068, '三体', '刘慈欣', @cat_tech),
(1069, '球状闪电', '刘慈欣', @cat_tech),
(1070, '失控', '凯文·凯利', @cat_tech),

-- ========== 历史（25 本）category_id = 历史 ==========
(1071, '史记', '司马迁', @cat_history),
(1072, '资治通鉴', '司马光', @cat_history),
(1073, '中国通史', '吕思勉', @cat_history),
(1074, '国史大纲', '钱穆', @cat_history),
(1075, '万历十五年', '黄仁宇', @cat_history),
(1076, '中国历代政治得失', '钱穆', @cat_history),
(1077, '明朝那些事儿', '当年明月', @cat_history),
(1078, '大秦帝国', '孙皓晖', @cat_history),
(1079, '人类简史', '尤瓦尔·赫拉利', @cat_history),
(1080, '未来简史', '尤瓦尔·赫拉利', @cat_history),
(1081, '枪炮、病菌与钢铁', '贾雷德·戴蒙德', @cat_history),
(1082, '全球通史', '斯塔夫里阿诺斯', @cat_history),
(1083, '罗马人的故事', '盐野七生', @cat_history),
(1084, '光荣与梦想', '威廉·曼彻斯特', @cat_history),
(1085, '第二次世界大战回忆录', '丘吉尔', @cat_history),
(1086, '剑桥中国史', '费正清', @cat_history),
(1087, '天朝的崩溃', '茅海建', @cat_history),
(1088, '叫魂', '孔飞力', @cat_history),
(1089, '中国大历史', '黄仁宇', @cat_history),
(1090, '东晋门阀政治', '田余庆', @cat_history),
(1091, '隋唐制度渊源略论稿', '陈寅恪', @cat_history),
(1092, '中国近代史', '蒋廷黻', @cat_history),
(1093, '激荡三十年', '吴晓波', @cat_history),
(1094, '忽必烈的挑战', '杉山正明', @cat_history),
(1095, '丝绸之路', '彼得·弗兰科潘', @cat_history),

-- ========== 未分类（5 本）category_id = 未分类 ==========
(1096, '如何阅读一本书', '莫提默·艾德勒', @cat_other),
(1097, '穷查理宝典', '查理·芒格', @cat_other),
(1098, '原则', '瑞·达利欧', @cat_other),
(1099, '思考，快与慢', '丹尼尔·卡尼曼', @cat_other),
(1100, '被讨厌的勇气', '岸见一郎', @cat_other)

ON DUPLICATE KEY UPDATE
    title = VALUES(title),
    author = VALUES(author),
    category_id = VALUES(category_id);

-- 统计
SELECT c.name AS category_name, COUNT(b.id) AS book_count
FROM book b
JOIN category c ON b.category_id = c.id
WHERE b.id BETWEEN 1001 AND 1100
GROUP BY c.name, c.sort_order
ORDER BY c.sort_order;

SELECT COUNT(*) AS seeded_total FROM book WHERE id BETWEEN 1001 AND 1100;
