import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import CategoryTree from '../components/Category/CategoryTree';
import TagGroups from '../components/Tag/TagGroups';
import QuestionList from '../components/Question/QuestionList';
import { questionAPI } from '../api/question';
import { useAuth } from '../hooks/useAuth';
import '../styles/main.css';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedTag, setSelectedTag] = useState(null);
  const [showPlaceholder, setShowPlaceholder] = useState(true);

  // 非管理员重定向到用户首页
  useEffect(() => {
    if (user && user.is_admin !== 1 && user.is_admin !== true) {
      navigate('/user-home', { replace: true });
    }
  }, [user, navigate]);

  // 构建树形结构
  const buildTree = (items, parentId = 0) => {
    return items
      .filter(item => item.parent_id === parentId)
      .sort((a, b) => (a.sort_order || 99) - (b.sort_order || 99))
      .map(item => ({
        ...item,
        children: buildTree(items, item.id)
      }));
  };

  // 初始化数据
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      // 从后端获取分类和标签树
      const categoriesData = await fetch('http://localhost:8000/api/categories/tree').then(r => r.json());
      const tagsData = await fetch('http://localhost:8000/api/tags/tree').then(r => r.json());

      console.log('分类数据:', categoriesData);
      console.log('标签数据:', tagsData);

      // 后端已经返回树形结构，直接使用
      if (Array.isArray(categoriesData)) {
        setCategories(categoriesData);
      }

      if (Array.isArray(tagsData)) {
        setTags(tagsData);
      }
    } catch (err) {
      console.error('Failed to fetch initial data:', err);
    }
  };

  // 查询题目
  const fetchQuestions = async (categoryId, tagId) => {
    if (!categoryId && !tagId) {
      setShowPlaceholder(true);
      setQuestions([]);
      return;
    }

    setShowPlaceholder(false);
    setLoading(true);
    setError(null);

    try {
      const params = {};
      if (categoryId) params.category_id = categoryId;
      if (tagId) params.tag_id = tagId;
      params.limit = 100;

      const result = await questionAPI.getQuestions(params);
      console.log('题目查询结果:', result);

      // 后端返回格式：{ total: number, items: [...] }
      if (result && Array.isArray(result.items)) {
        setQuestions(result.items);
      } else {
        setError('数据格式错误');
      }
    } catch (err) {
      console.error('查询题目失败:', err);
      setError(err.response?.data?.detail || err.message || '网络请求失败');
    } finally {
      setLoading(false);
    }
  };

  // 处理分类选择
  const handleCategorySelect = (id, name) => {
    setSelectedCategory(id ? { id, name } : null);
    fetchQuestions(id, selectedTag?.id);
  };

  // 处理标签选择
  const handleTagSelect = (id, name) => {
    setSelectedTag(id ? { id, name } : null);
    fetchQuestions(selectedCategory?.id, id);
  };

  // 生成标题
  const getResultTitle = () => {
    if (!selectedCategory && !selectedTag) {
      return '题目查询结果';
    }

    const catName = selectedCategory ? selectedCategory.name : '全部分类';
    const tagName = selectedTag ? selectedTag.name : '全部标签';
    const count = questions.length;

    return (
      <>
        <span style={{ color: 'var(--primary-color)' }}>{catName}</span> × {tagName}
        {!loading && !showPlaceholder && (
          <span className="count-badge">共 {count} 题</span>
        )}
      </>
    );
  };

  return (
    <MainLayout>
      <div className="container">
        {/* 左侧：学科分类树 */}
        <div className="panel tree">
          <div className="panel-header">
            <span>📖</span> 学科知识体系 (Category)
          </div>
          <div className="panel-body">
            <CategoryTree
              categories={categories}
              onSelect={handleCategorySelect}
            />
          </div>
        </div>

        {/* 中间：题目展示区 */}
        <div className="panel">
          <div className="panel-header">
            <span>🔍</span>
            <span id="resultTitle">{getResultTitle()}</span>
          </div>
          <div className="panel-body demo-area" style={{ alignItems: 'flex-start', display: 'block' }}>
            {showPlaceholder ? (
              <div style={{ width: '100%', textAlign: 'center', marginTop: '50px', color: '#9ca3af' }}>
                <p>
                  请分别选择左侧的<b>[学科]</b>和右侧的<b>[标签]</b>
                  <br />
                  系统将自动查询数据库
                </p>
              </div>
            ) : (
              <QuestionList
                questions={questions}
                loading={loading}
                error={error}
              />
            )}
          </div>
        </div>

        {/* 右侧：多维标签分组 */}
        <div className="panel">
          <div className="panel-header">
            <span>🏷️</span> 多维标签系统 (Tags)
          </div>
          <div className="panel-body">
            <TagGroups
              tagGroups={tags}
              onSelect={handleTagSelect}
            />
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Home;
