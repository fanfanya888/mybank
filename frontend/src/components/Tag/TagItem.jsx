const TagItem = ({ tag, isSelected, onClick, isStrategy }) => {
  return (
    <div
      className={`tag-item ${isSelected ? 'selected' : ''}`}
      onClick={() => onClick(tag.id, tag.name)}
    >
      {tag.name}
    </div>
  );
};

export default TagItem;
