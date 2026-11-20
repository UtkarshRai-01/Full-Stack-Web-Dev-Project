import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { bookmarksAPI } from '../services/api';
import PostCard from '../components/posts/PostCard';
import './Bookmarks.css';

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const { data } = await bookmarksAPI.getBookmarks();
      setBookmarks(data);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle bookmark removal
  const handleBookmarkToggle = (postId) => {
    setBookmarks((prevBookmarks) => 
      prevBookmarks.filter((bookmark) => bookmark.post._id !== postId)
    );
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
        <title>My Bookmarks - Nimbus Blogs</title>
      </Helmet>

      <div className="bookmarks-page">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="bookmarks-header">
              <h1>Saved Articles</h1>
              <p>Your reading list of bookmarked posts</p>
            </div>

            {bookmarks.length > 0 ? (
              <div className="posts-grid">
                {bookmarks.map((bookmark) => (
                  <PostCard 
                    key={bookmark._id} 
                    post={bookmark.post} 
                    onBookmarkToggle={handleBookmarkToggle}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-bookmarks">
                <h2>No bookmarks yet</h2>
                <p>Start exploring and save articles you want to read later.</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Bookmarks;
