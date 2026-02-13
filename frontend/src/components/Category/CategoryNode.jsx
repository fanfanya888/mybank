import { useState } from 'react';

const CategoryNode = ({ node, selectedId, onSelect }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = node.children && node.children.length > 0;
  const isActive = selectedId === node.id;

  const handleClick = () => {
    onSelect(node.id, node.name);
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  const icon = hasChildren ? (isExpanded ? '▼' : '▶') : '•';

  return (
    <li>
      <div
        className={`tree-node ${isActive ? 'active' : ''}`}
        onClick={handleClick}
      >
        <span className="toggle-icon">{icon}</span>
        {node.name}
      </div>

      {hasChildren && (
        <div className="children" style={{ display: isExpanded ? 'block' : 'none' }}>
          <ul>
            {node.children.map(child => (
              <CategoryNode
                key={child.id}
                node={child}
                selectedId={selectedId}
                onSelect={onSelect}
              />
            ))}
          </ul>
        </div>
      )}
    </li>
  );
};

export default CategoryNode;
