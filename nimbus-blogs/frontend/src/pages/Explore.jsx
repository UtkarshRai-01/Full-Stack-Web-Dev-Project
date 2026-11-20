import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { postsAPI } from '../services/api';
import BlogCard from '../components/explore/BlogCard';
import './Explore.css';


const Explore = () => {
  const location = useLocation();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);


  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        // Fetch top 10 posts sorted by views
        const response = await postsAPI.getAllPosts({ 
          limit: 10,
          sort: '-views' // Sort by views in descending order
        });
        const fetchedPosts = response.data?.posts || response.posts || [];
        setPosts(fetchedPosts);
      } catch (error) {
        console.error('Error fetching posts:', error);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };


    fetchPosts();
  }, []);


  return (
    <div className="explore-page">
      <section className="trending-section">
        <div className="container">
          <h2 className="section-title">Top Posts</h2>
          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
            </div>
          ) : posts.length > 0 ? (
            <div className="posts-grid">
              {posts.map((post) => (
                <BlogCard key={post._id || post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No posts found. Be the first to create one!</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};


export default Explore;
