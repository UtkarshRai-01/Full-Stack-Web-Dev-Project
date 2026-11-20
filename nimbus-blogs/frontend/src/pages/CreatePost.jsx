import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import PostEditor from '../components/posts/PostEditor';
import { postsAPI } from '../services/api';
import './CreatePost.css';

const CATEGORY_SUGGESTIONS = [
  'Software Development',
  'Web Development',
  'Frontend Development',
  'Backend Development',
  'Mobile Development',
  'Full Stack Development',
  'DevOps',
  'Cloud Computing',
  'Cybersecurity',
  'Data Science',
  'Machine Learning',
  'Artificial Intelligence',
  'Programming Languages',
  'Database Management',
  'System Architecture',
  'Computer Science',
  'Technical Writing',
  'Product Management',
  'SaaS',
  'API Development'
];

const CreatePost = () => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    coverImage: '',
    categories: '',
    tags: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categorySuggestions, setCategorySuggestions] = useState([]);
  const [showCategorySuggestions, setShowCategorySuggestions] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setFormData({ ...formData, categories: value });

    // Get the current word being typed (after last comma)
    const words = value.split(',');
    const currentWord = words[words.length - 1].trim();

    if (currentWord.length > 0) {
      // Filter suggestions based on current input
      const filtered = CATEGORY_SUGGESTIONS.filter(cat =>
        cat.toLowerCase().includes(currentWord.toLowerCase())
      );
      setCategorySuggestions(filtered);
      setShowCategorySuggestions(filtered.length > 0);
    } else {
      setShowCategorySuggestions(false);
    }
  };

  const handleCategoryFocus = () => {
    if (formData.categories === '') {
      setCategorySuggestions(CATEGORY_SUGGESTIONS);
      setShowCategorySuggestions(true);
    }
  };

  const handleCategoryBlur = () => {
    // Delay to allow click event on suggestion
    setTimeout(() => {
      setShowCategorySuggestions(false);
    }, 200);
  };

  const handleSuggestionClick = (suggestion) => {
    const words = formData.categories.split(',');
    words[words.length - 1] = suggestion;
    const newValue = words.join(', ').trim();
    setFormData({ ...formData, categories: newValue + ', ' });
    setShowCategorySuggestions(false);
    
    // Refocus the input after selection
    document.getElementById('categories').focus();
  };

  const handleContentChange = (value) => {
    setFormData({ ...formData, content: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const postData = {
        ...formData,
        categories: formData.categories.split(',').map((cat) => cat.trim()).filter(Boolean),
        tags: formData.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      };

      const { data } = await postsAPI.createPost(postData);
      navigate(`/post/${data.slug}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Create New Post - Nimbus Blogs</title>
      </Helmet>

      <div className="create-post-page">
        <div className="container">
          <div className="create-post-header">
            <h1>Create New Post</h1>
            <p>Share your thoughts with the world</p>
          </div>

          <form className="create-post-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter an engaging title..."
                required
                maxLength="200"
              />
            </div>

            <div className="form-group">
              <label htmlFor="coverImage">Cover Image URL</label>
              <input
                type="url"
                id="coverImage"
                name="coverImage"
                value={formData.coverImage}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
              {formData.coverImage && (
                <div className="image-preview">
                  <img src={formData.coverImage} alt="Cover preview" />
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="excerpt">Excerpt</label>
              <textarea
                id="excerpt"
                name="excerpt"
                value={formData.excerpt}
                onChange={handleChange}
                placeholder="Brief summary of your post (optional)"
                rows="3"
                maxLength="300"
              />
            </div>

            <div className="form-group">
              <label htmlFor="content">Content *</label>
              <PostEditor value={formData.content} onChange={handleContentChange} />
            </div>

            <div className="form-row">
              <div className="form-group category-autocomplete">
                <label htmlFor="categories">Categories</label>
                <input
                  type="text"
                  id="categories"
                  name="categories"
                  value={formData.categories}
                  onChange={handleCategoryChange}
                  onFocus={handleCategoryFocus}
                  onBlur={handleCategoryBlur}
                  placeholder="Start typing or select from suggestions..."
                  autoComplete="off"
                />
                <p className="input-hint">Separate multiple categories with commas</p>
                
                {showCategorySuggestions && categorySuggestions.length > 0 && (
                  <div className="autocomplete-dropdown">
                    {categorySuggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className="autocomplete-item"
                        onMouseDown={(e) => e.preventDefault()} // Prevent blur
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        {suggestion}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="tags">Tags</label>
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="react, javascript, tutorial (comma-separated)"
                />
              </div>
            </div>

            {error && <div className="form-error">{error}</div>}

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Publishing...' : 'Publish Post'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreatePost;
