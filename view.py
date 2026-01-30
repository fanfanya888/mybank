import pymysql

# 1. 数据库配置 (请保持与主程序一致)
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

def get_all_child_ids(cursor, parent_id):
    """递归获取某个分类下所有的子分类ID"""
    ids = [parent_id]
    cursor.execute("SELECT id FROM new_category WHERE parent_id = %s", (parent_id,))
    children = cursor.fetchall()
    for child in children:
        ids.extend(get_all_child_ids(cursor, child['id']))
    return ids

def count_main_category_questions():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            # 1. 查找所有一级大类 (parent_id 为 0 的分类)
            cursor.execute("SELECT id, name FROM new_category WHERE parent_id = 0 ORDER BY sort_order ASC")
            main_categories = cursor.fetchall()

            if not main_categories:
                print("未找到一级大类。")
                return

            print("=" * 45)
            print(f"{'一级大类名称':<20} | {'题目总数':<10}")
            print("-" * 45)

            grand_total = 0

            # 2. 遍历每个大类，计算其包含的所有子类题目之和
            for cat in main_categories:
                cat_id = cat['id']
                cat_name = cat['name']

                # 获取该大类下所有的子分类ID（包括它自己）
                all_ids = get_all_child_ids(cursor, cat_id)
                
                # 在题目表中查询这些 ID 对应的题目数量
                # 使用 IN 语句：SELECT COUNT(*) FROM new_questions WHERE category_id IN (1, 2, 3...)
                placeholders = ', '.join(['%s'] * len(all_ids))
                sql = f"SELECT COUNT(*) as total FROM new_questions WHERE category_id IN ({placeholders})"
                cursor.execute(sql, tuple(all_ids))
                
                result = cursor.fetchone()
                count = result['total'] if result else 0
                
                print(f"{cat_name:<20} | {count:<10}")
                grand_total += count

            print("-" * 45)
            print(f"{'全库题目总计':<20} | {grand_total:<10}")
            print("=" * 45)

    except Exception as e:
        print(f"查询出错: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    count_main_category_questions()