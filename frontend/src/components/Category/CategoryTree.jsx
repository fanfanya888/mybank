import { useState, useEffect } from 'react';
import CategoryNode from './CategoryNode';

const CategoryTree = ({ categories, onSelect }) => {
  const [selectedId, setSelectedId] = useState(null);

  const handleSelect = (id, name) => {
    // 如果点击的是已选中的节点，则取消选中
    if (selectedId === id) {
      setSelectedId(null);
      onSelect(null, null);
    } else {
      setSelectedId(id);
      onSelect(id, name);
    }
  };

  return (
    <div className="tree">
      <ul>
        {categories.map(node => (
          <CategoryNode
            key={node.id}
            node={node}
            selectedId={selectedId}
            onSelect={handleSelect}
          />
        ))}
      </ul>
    </div>
  );
};

export default CategoryTree;
