import sys
sys.path.insert(0, '.')
from app.database import get_db_connection

# 创建已发布试卷表
create_published_exams = '''
CREATE TABLE IF NOT EXISTS published_exams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL COMMENT '试卷标题',
    category_id INT COMMENT '分类ID',
    category_name VARCHAR(100) COMMENT '分类名称',
    tag_id INT COMMENT '标签ID',
    question_count INT NOT NULL COMMENT '题目数量',
    question_ids TEXT NOT NULL COMMENT '题目ID列表，逗号分隔',
    created_by INT COMMENT '创建人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    status TINYINT DEFAULT 1 COMMENT '状态：1-已发布，0-已下架',
    INDEX idx_category (category_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='已发布试卷表';
'''

# 创建用户答题记录表
create_user_answers = '''
CREATE TABLE IF NOT EXISTS user_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    exam_id INT NOT NULL COMMENT '试卷ID',
    user_id INT NOT NULL COMMENT '用户ID',
    question_id INT NOT NULL COMMENT '题目ID',
    user_answer TEXT COMMENT '用户答案',
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '提交时间',
    INDEX idx_exam_user (exam_id, user_id),
    INDEX idx_user (user_id),
    FOREIGN KEY (exam_id) REFERENCES published_exams(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户答题记录表';
'''

# 创建答题会话表
create_exam_sessions = '''
CREATE TABLE IF NOT EXISTS exam_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    exam_id INT NOT NULL COMMENT '试卷ID',
    user_id INT NOT NULL COMMENT '用户ID',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '开始时间',
    submitted_at TIMESTAMP NULL COMMENT '提交时间',
    status TINYINT DEFAULT 0 COMMENT '状态：0-答题中，1-已提交',
    INDEX idx_exam_user (exam_id, user_id),
    INDEX idx_user_status (user_id, status),
    FOREIGN KEY (exam_id) REFERENCES published_exams(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='答题会话表';
'''

try:
    with get_db_connection() as conn:
        cursor = conn.cursor()

        cursor.execute(create_published_exams)
        print('创建 published_exams 表成功')

        cursor.execute(create_user_answers)
        print('创建 user_answers 表成功')

        cursor.execute(create_exam_sessions)
        print('创建 exam_sessions 表成功')

        cursor.close()
        print('数据库表创建完成！')
except Exception as e:
    print(f'错误: {e}')
