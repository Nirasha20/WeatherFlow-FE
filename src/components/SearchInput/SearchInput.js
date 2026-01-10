import React from 'react';
import './SearchInput.css';

const SearchInput = ({ 
  value, 
  onChange, 
  placeholder = 'Search...', 
  disabled = false,
  icon = '🔍'
}) => {
  return (
    <div className="search-input-wrapper">
      {icon && <span className="search-icon">{icon}</span>}
      <input
        type="text"
        className="search-input"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
    </div>
  );
};

export default SearchInput;
