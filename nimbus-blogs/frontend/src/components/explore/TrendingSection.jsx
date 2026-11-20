import React, { useState, useEffect } from 'react';
import BlogCard from './BlogCard';
import './TrendingSection.css';

const TrendingSection = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrendingPosts();
  }, []);

  const fetchTrendingPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/posts/trending?limit=10`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch posts');
      }
      
      const data = await response.json();
      setPosts(data);
    } catch (error) {
      console.error('Error fetching trending posts:', error);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="trending-section">
        <div className="container">
          <h2 className="section-title">Top Posts</h2>
          <div className="loading-message" style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-secondary)' }}>
            Loading posts...
          </div>
        </div>
      </section>
    );
  }

  if (posts.length === 0) {
    return (
      <section className="trending-section">
        <div className="container">
          <h2 className="section-title">Top Posts</h2>
          <div className="empty-message" style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-secondary)' }}>
            No posts available
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="trending-section">
      <div className="container">
        <h2 className="section-title">Top Posts</h2>
        <div className="blog-grid">
          {posts.map((post) => (
            <BlogCard key={post._id} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrendingSection;
