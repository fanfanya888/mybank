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
            # --- 1. 强化版基础 SQL ---
            # q.images: 新增的图片字段
            # c.name: 关联学科表获取学科名称
            # GROUP_CONCAT: 把该题关联的所有标签名合并成一个字符串，用逗号分隔
            sql = """
                SELECT 
                    q.id, q.content, q.answer, q.images,
                    c.name as cat_name,
                    GROUP_CONCAT(t.name) as tag_names
                FROM new_questions q
                LEFT JOIN new_category c ON q.category_id = c.id
                LEFT JOIN question_scenario_rel rel ON q.id = rel.question_id
                LEFT JOIN scenario_tags t ON rel.tag_id = t.id
            """
            
            where_clauses = []
            params = []

            # --- 2. 处理学科筛选 (包含父类查子类) ---
            if category_id and category_id != 'null':
                child_cat_ids = get_all_child_ids(cursor, 'new_category', category_id)
                placeholders = ', '.join(['%s'] * len(child_cat_ids))
                where_clauses.append(f"q.category_id IN ({placeholders})")
                params.extend(child_cat_ids)

            # --- 3. 处理标签筛选 (关键：使用子查询以保证能查到该题的所有标签) ---
            if tag_id and tag_id != 'null':
                child_tag_ids = get_all_child_ids(cursor, 'scenario_tags', tag_id)
                placeholders = ', '.join(['%s'] * len(child_tag_ids))
                # 解释：筛选出“关联了这些标签之一”的题目ID
                where_clauses.append(f"q.id IN (SELECT question_id FROM question_scenario_rel WHERE tag_id IN ({placeholders}))")
                params.extend(child_tag_ids)

            # --- 4. 组装 SQL ---
            if where_clauses:
                sql += " WHERE " + " AND ".join(where_clauses)
            
            # 必须按 q.id 分组，否则 GROUP_CONCAT 会把所有题目揉在一起
            sql += " GROUP BY q.id ORDER BY q.id DESC LIMIT 100"
            
            cursor.execute(sql, tuple(params))
            questions = cursor.fetchall()
            
        conn.close()
        # 返回的数据里现在包含了：id, content, answer, images, cat_name, tag_names
        return jsonify({'status': 'success', 'data': questions})

    except Exception as e:
        print(f"Error: {e}") # 打印错误日志方便排查
        return jsonify({'status': 'error', 'message': str(e)}), 500
if __name__ == '__main__':
    app.run(debug=True, port=5000)