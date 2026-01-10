import React from 'react';
import './FilterButton.css';

const FilterButton = ({ 
  children, 
  active = false, 
  onClick, 
  disabled = false 
}) => {
  return (
    <button
      className={`filter-button ${active ? 'active' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default FilterButton;
