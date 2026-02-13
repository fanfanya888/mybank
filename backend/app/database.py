import pymysql
from contextlib import contextmanager
from app.config import settings


def get_db_config():
    """获取数据库配置"""
    return {
        'host': settings.DB_HOST,
        'user': settings.DB_USER,
        'password': settings.DB_PASSWORD,
        'db': settings.DB_NAME,
        'charset': settings.DB_CHARSET,
        'cursorclass': pymysql.cursors.DictCursor
    }


@contextmanager
def get_db_connection():
    """数据库连接上下文管理器"""
    conn = pymysql.connect(**get_db_config())
    try:
        yield conn
        conn.commit()
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()


def get_db_cursor():
    """获取数据库游标（用于 FastAPI 依赖注入）"""
    conn = pymysql.connect(**get_db_config())
    try:
        cursor = conn.cursor()
        yield cursor
        conn.commit()
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        cursor.close()
        conn.close()
