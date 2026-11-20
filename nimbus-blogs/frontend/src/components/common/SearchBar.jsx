import React, { useState, useRef, useEffect } from 'react';
import { FaSearch, FaTag } from 'react-icons/fa';
import './SearchBar.css';

const SearchBar = ({ onSearch, placeholder = "Search articles, topics, authors...", suggestions = [], posts = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.trim().length > 0) {
      const searchValue = value.toLowerCase();
      const filtered = [];

      // 1. Filter by post titles
      const titleMatches = suggestions
        .filter(item => item.toLowerCase().includes(searchValue))
        .map(title => ({ type: 'title', value: title }));

      // 2. Filter by categories and get posts with matching categories
      const categoryMatches = [];
      const seenTitles = new Set(titleMatches.map(m => m.value));

      posts.forEach(post => {
        if (post.categories) {
          const hasMatchingCategory = post.categories.some(cat => 
            cat.toLowerCase().includes(searchValue)
          );
          
          if (hasMatchingCategory && !seenTitles.has(post.title)) {
            categoryMatches.push({
              type: 'category',
              value: post.title,
              category: post.categories.find(cat => 
                cat.toLowerCase().includes(searchValue)
              )
            });
            seenTitles.add(post.title);
          }
        }
      });

      // Combine results: title matches first, then category matches
      filtered.push(...titleMatches, ...categoryMatches);
      
      setFilteredSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
      setActiveSuggestion(0);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchTerm);
    }
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchTerm(suggestion.value);
    setShowSuggestions(false);
    if (onSearch) {
      onSearch(suggestion.value);
    }
  };

  const handleKeyDown = (e) => {
    // Arrow down
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (activeSuggestion < filteredSuggestions.length - 1) {
        setActiveSuggestion(activeSuggestion + 1);
      }
    }
    // Arrow up
    else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (activeSuggestion > 0) {
        setActiveSuggestion(activeSuggestion - 1);
      }
    }
    // Enter
    else if (e.key === 'Enter' && showSuggestions && filteredSuggestions.length > 0) {
      e.preventDefault();
      handleSuggestionClick(filteredSuggestions[activeSuggestion]);
    }
    // Escape
    else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <form className="search-bar-container" onSubmit={handleSubmit} ref={searchRef}>
      <div className={`search-bar-wrapper ${isFocused ? 'focused' : ''}`}>
        <div className="search-icon-wrapper">
          <FaSearch className="search-icon" />
        </div>
        <input
          type="text"
          className="search-input"
          placeholder={placeholder}
          value={searchTerm}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
        />
        <button type="submit" className="search-button">
          Search
        </button>
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="suggestions-dropdown">
          {filteredSuggestions.map((suggestion, index) => (
            <div
              key={index}
              className={`suggestion-item ${index === activeSuggestion ? 'active' : ''}`}
              onMouseDown={() => handleSuggestionClick(suggestion)}
            >
              {suggestion.type === 'title' ? (
                <>
                  <FaSearch className="suggestion-icon" />
                  <span>{suggestion.value}</span>
                </>
              ) : (
                <>
                  <FaTag className="suggestion-icon category-icon" />
                  <div className="suggestion-content">
                    <span className="suggestion-title">{suggestion.value}</span>
                    <span className="suggestion-category">in {suggestion.category}</span>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </form>
  );
};

export default SearchBar;
