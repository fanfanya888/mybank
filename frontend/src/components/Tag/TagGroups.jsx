import { useState } from 'react';
import TagItem from './TagItem';

const TagGroups = ({ tagGroups, onSelect }) => {
  const [selectedId, setSelectedId] = useState(null);

  const handleTagClick = (id, name) => {
    // 如果点击的是已选中的标签，则取消选中
    if (selectedId === id) {
      setSelectedId(null);
      onSelect(null, null);
    } else {
      setSelectedId(id);
      onSelect(id, name);
    }
  };

  return (
    <div>
      {tagGroups.map(group => {
        const isStrategy = group.id === 1;
        const extraClass = isStrategy ? 'strategy' : '';

        return (
          <div key={group.id} className={`tag-group ${extraClass}`}>
            <div className="tag-group-title">{group.name}</div>
            <div className="tag-list">
              {group.children && group.children.length > 0 ? (
                group.children.map(tag => (
                  <TagItem
                    key={tag.id}
                    tag={tag}
                    isSelected={selectedId === tag.id}
                    onClick={handleTagClick}
                    isStrategy={isStrategy}
                  />
                ))
              ) : (
                <span style={{ color: '#ccc', fontSize: '0.8rem' }}>无子标签</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TagGroups;
