from flask import Flask, render_template, request, jsonify # 1. 引入 request 和 jsonify
import pymysql
import json

app = Flask(__name__)

# ... (数据库配置保持不变) ...
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': 'root',
    'db': 'question_bank_v2',
    'charset': 'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor
}

def get_db_connection():
    return pymysql.connect(**DB_CONFIG)

# ---------------------------------------------------------
# 新增一个工具函数：获取某个分类下所有的子分类 ID (递归)
# ---------------------------------------------------------
def get_all_child_ids(cursor, table_name, parent_id):
    # 先把自己的 ID 放进去
    all_ids = [int(parent_id)]
    # 查找所有子节点
    cursor.execute(f"SELECT id FROM {table_name} WHERE parent_id = %s", (parent_id,))
    children = cursor.fetchall()
    for child in children:
        # 递归调用
        all_ids.extend(get_all_child_ids(cursor, table_name, child['id']))
    return all_ids

@app.route('/')
def index():
    # ... (原有的 index 逻辑保持不变) ...
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM new_category ORDER BY sort_order ASC, id ASC")
            categories = cursor.fetchall()
            cursor.execute("SELECT * FROM scenario_tags ORDER BY sort_order ASC, id ASC")
            tags = cursor.fetchall()
        conn.close()
        return render_template('index.html', 
                             categories_json=json.dumps(categories, ensure_ascii=False),
                             tags_json=json.dumps(tags, ensure_ascii=False))
    except Exception as e:
        return f"数据库连接出错: {str(e)}"

# ==========================================
# [新增] 3. 查询题目的 API 接口
# ==========================================
@app.route('/api/questions')
def get_questions():
    category_id = request.args.get('category_id')
    tag_id = request.args.get('tag_id')

    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            # 基础 SQL：使用 DISTINCT 避免重复
            sql = "SELECT DISTINCT q.id, q.content, q.answer FROM new_questions q"
            where_clauses = []
            params = []

            # 情况 A：如果选了学科 (包含父类查子类)
            if category_id and category_id != 'null':
                child_cat_ids = get_all_child_ids(cursor, 'new_category', category_id)
                placeholders = ', '.join(['%s'] * len(child_cat_ids))
                where_clauses.append(f"q.category_id IN ({placeholders})")
                params.extend(child_cat_ids)

            # 情况 B：如果选了标签 (包含父标签查子标签)
            if tag_id and tag_id != 'null':
                # 先关联标签关系表
                sql += " JOIN question_scenario_rel r ON q.id = r.question_id"
                child_tag_ids = get_all_child_ids(cursor, 'scenario_tags', tag_id)
                placeholders = ', '.join(['%s'] * len(child_tag_ids))
                where_clauses.append(f"r.tag_id IN ({placeholders})")
                params.extend(child_tag_ids)

            # 动态组装 WHERE 语句
            if where_clauses:
                sql += " WHERE " + " AND ".join(where_clauses)
            
            sql += " ORDER BY q.id DESC LIMIT 100"
            
            cursor.execute(sql, tuple(params))
            questions = cursor.fetchall()
            
        conn.close()
        return jsonify({'status': 'success', 'data': questions})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)