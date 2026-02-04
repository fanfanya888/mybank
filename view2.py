import pymysql
import os

# ================= 配置区域 =================
# 1. 数据库连接配置
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': 'root',
    'database': 'question_bank_v2',
    'port': 3306,
    'charset': 'utf8mb4'
}

# 2. 硬编码：你想查哪个学科 ID 的题目
TARGET_CATEGORY_ID = 5002 
# ===========================================

def generate_html(questions):
    """生成带有样式的 HTML 页面"""
    
    # 遍历数据，生成题目卡片的 HTML 字符串
    cards_html = ""
    for idx, q in enumerate(questions, 1):
        # 处理可能的空数据
        content = q['content'] or "无题目内容"
        answer = q['answer'] or "暂无答案"
        category_name = q['category_name'] or "未知分类"
        
        cards_html += f"""
        <div class="card" data-content="{content} {answer}">
            <div class="q-header">
                <span class="q-id">#{q['question_id']}</span>
                <span class="q-category">{category_name}</span>
            </div>
            <div class="q-content">
                <strong>题目：</strong> {content}
            </div>
            <details class="q-answer">
                <summary>查看/收起答案</summary>
                <div class="answer-text">{answer}</div>
            </details>
        </div>
        """

    # HTML 模板结构 (包含 CSS 样式和简单的 JS 搜索功能)
    html_template = f"""
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>学科题库 - ID: {TARGET_CATEGORY_ID}</title>
        <style>
            body {{ font-family: "Microsoft YaHei", sans-serif; background-color: #f4f7f6; color: #333; margin: 0; padding: 20px; }}
            .container {{ max-width: 900px; margin: 0 auto; }}
            .header {{ text-align: center; margin-bottom: 20px; }}
            .search-box {{ width: 100%; padding: 12px; font-size: 16px; border: 2px solid #ddd; border-radius: 8px; margin-bottom: 20px; box-sizing: border-box; transition: border-color 0.3s; }}
            .search-box:focus {{ outline: none; border-color: #3498db; }}
            .stats {{ font-size: 14px; color: #666; margin-bottom: 20px; text-align: center; }}
            
            /* 卡片样式 */
            .card {{ background: #fff; border-radius: 8px; padding: 20px; margin-bottom: 15px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); border-left: 5px solid #3498db; transition: transform 0.2s; }}
            .card:hover {{ transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.1); }}
            .q-header {{ display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 13px; color: #888; border-bottom: 1px solid #eee; padding-bottom: 8px; }}
            .q-id {{ font-weight: bold; color: #3498db; }}
            .q-category {{ background-color: #e8f4fd; color: #1579be; padding: 3px 8px; border-radius: 12px; font-weight: bold; }}
            .q-content {{ font-size: 16px; line-height: 1.6; color: #2c3e50; margin-bottom: 15px; white-space: pre-wrap; }}
            
            /* 折叠答案样式 */
            details.q-answer summary {{ cursor: pointer; color: #e67e22; font-weight: bold; user-select: none; outline: none; padding: 5px 0; }}
            details.q-answer summary:hover {{ color: #d35400; }}
            .answer-text {{ margin-top: 10px; padding: 15px; background-color: #fdfaf6; border-left: 4px solid #e67e22; font-size: 15px; color: #555; border-radius: 4px; white-space: pre-wrap; }}
            
            /* 隐藏卡片 (用于搜索) */
            .hidden {{ display: none; }}
        </style>
    </head>
    <body>
        <div class="container">
            <h1 class="header">📚 学科 ID: {TARGET_CATEGORY_ID} 题库检索</h1>
            <div class="stats">共检索到 <b>{len(questions)}</b> 道题目</div>
            
            <!-- 搜索框 -->
            <input type="text" id="searchInput" class="search-box" placeholder="🔍 输入关键词实时搜索题目或答案..." onkeyup="searchQuestions()">

            <div id="cardContainer">
                {cards_html}
            </div>
        </div>

        <script>
            // 实时搜索功能
            function searchQuestions() {{
                const keyword = document.getElementById("searchInput").value.toLowerCase();
                const cards = document.querySelectorAll(".card");
                
                cards.forEach(card => {{
                    // 获取预存在 data-content 中的文本内容
                    const content = card.getAttribute("data-content").toLowerCase();
                    if (content.includes(keyword)) {{
                        card.classList.remove("hidden");
                    }} else {{
                        card.classList.add("hidden");
                    }}
                }});
            }}
        </script>
    </body>
    </html>
    """

    # 保存为 HTML 文件
    filename = f"questions_category_{TARGET_CATEGORY_ID}.html"
    with open(filename, "w", encoding="utf-8") as f:
        f.write(html_template)
    
    print(f"✅ 成功! 静态页面已生成: {os.path.abspath(filename)}")


def fetch_and_export():
    connection = pymysql.connect(**DB_CONFIG, cursorclass=pymysql.cursors.DictCursor)
    try:
        with connection.cursor() as cursor:
            # 查询该 ID 及子 ID 的题目
            sql = """
            SELECT 
                q.id AS question_id,
                c.name AS category_name,
                q.content,
                q.answer
            FROM 
                new_questions q
            JOIN 
                new_category c ON q.category_id = c.id
            WHERE 
                q.category_id = %s 
                OR q.category_id IN (SELECT id FROM new_category WHERE parent_id = %s)
            ORDER BY q.id ASC
            """
            cursor.execute(sql, (TARGET_CATEGORY_ID, TARGET_CATEGORY_ID))
            questions = cursor.fetchall()
            
            if not questions:
                print("⚠️ 该学科 ID 下没有找到题目。")
                return

            # 调用生成 HTML 函数
            generate_html(questions)

    except Exception as e:
        print(f"❌ 发生错误: {e}")
    finally:
        connection.close()

if __name__ == "__main__":
    fetch_and_export()