import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import PostEditor from '../components/posts/PostEditor';
import { postsAPI } from '../services/api';
import './CreatePost.css';

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    coverImage: '',
    categories: '',
    tags: '',
    published: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      // Use getPostById instead of getPostBySlug
      const { data } = await postsAPI.getPostById(id);
      setFormData({
        title: data.title,
        content: data.content,
        excerpt: data.excerpt || '',
        coverImage: data.coverImage || '',
        categories: data.categories?.join(', ') || '',
        tags: data.tags?.join(', ') || '',
        published: data.published,
      });
    } catch (err) {
      setError('Failed to load post');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleContentChange = (value) => {
    setFormData({ ...formData, content: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const postData = {
        ...formData,
        categories: formData.categories.split(',').map((cat) => cat.trim()).filter(Boolean),
        tags: formData.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      };

      const { data } = await postsAPI.updatePost(id, postData);
      navigate(`/post/${data.slug}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Edit Post - Nimbus Blogs</title>
      </Helmet>

      <div className="create-post-page">
        <div className="container">
          <div className="create-post-header">
            <h1>Edit Post</h1>
            <p>Update your article</p>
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
                rows="3"
                maxLength="300"
              />
            </div>

            <div className="form-group">
              <label htmlFor="content">Content *</label>
              <PostEditor value={formData.content} onChange={handleContentChange} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="categories">Categories</label>
                <input
                  type="text"
                  id="categories"
                  name="categories"
                  value={formData.categories}
                  onChange={handleChange}
                  placeholder="Web Development, AI, DevOps (comma-separated)"
                />
              </div>

              <div className="form-group">
                <label htmlFor="tags">Tags</label>
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="nodejs, express, api (comma-separated)"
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
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Update Post'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default EditPost;
