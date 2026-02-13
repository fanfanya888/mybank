-- 用户表（如果不存在则创建）
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL UNIQUE,
  `email` varchar(100) DEFAULT NULL,
  `hashed_password` varchar(255) NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `is_admin` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 插入默认管理员账号（用户名: admin, 密码: admin123）
INSERT INTO `users` (`username`, `email`, `hashed_password`, `is_active`, `is_admin`)
VALUES ('admin', 'admin@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqVqN4QLZS', 1, 1)
ON DUPLICATE KEY UPDATE username=username;

-- 插入测试用户（用户名: test, 密码: test123）
INSERT INTO `users` (`username`, `email`, `hashed_password`, `is_active`, `is_admin`)
VALUES ('test', 'test@example.com', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 1, 0)
ON DUPLICATE KEY UPDATE username=username;
