import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaStar, FaBookmark, FaClock, FaEye } from 'react-icons/fa';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { bookmarksAPI } from '../../services/api';
import './PostCard.css';


const PostCard = ({ post, onBookmarkToggle }) => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarking, setBookmarking] = useState(false);


  // Check if post is bookmarked on component mount
  useEffect(() => {
    const checkBookmarkStatus = async () => {
      if (isAuthenticated && user && post._id) {
        try {
          const { data } = await bookmarksAPI.getBookmarks();
          const bookmarked = data.some(bookmark => bookmark.post._id === post._id);
          setIsBookmarked(bookmarked);
        } catch (error) {
          console.error('Error checking bookmark status:', error);
        }
      }
    };
    
    checkBookmarkStatus();
  }, [post._id, isAuthenticated, user]);


  const stripHtml = (html) => {
    const tmp = document.createElement('DIV');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };


  const handleBookmarkClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();


    if (!isAuthenticated || bookmarking) return;


    setBookmarking(true);
    try {
      await bookmarksAPI.toggleBookmark(post._id);
      const newBookmarkState = !isBookmarked;
      setIsBookmarked(newBookmarkState);
      
      if (onBookmarkToggle && isBookmarked) {
        onBookmarkToggle(post._id);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    } finally {
      setBookmarking(false);
    }
  };

  // ✅ NEW: Handle author click - navigate to post instead of profile
  const handleAuthorClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/post/${post.slug}`);
  };


  return (
    <motion.article
      className="post-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -8 }}
    >
      <Link to={`/post/${post.slug}`}>
        {post.coverImage && (
          <div className="post-card-image">
            <img src={post.coverImage} alt={post.title} loading="lazy" />
          </div>
        )}


        <div className="post-card-content">
          <div className="post-card-meta">
            {/* ✅ FIXED: Click author to open post, not profile */}
            <div className="author-link" onClick={handleAuthorClick}>
              <img src={post.author.avatar} alt={post.author.username} />
              <span>{post.author.username}</span>
            </div>
            <span className="post-date">
              {format(new Date(post.createdAt), 'MMM dd, yyyy')}
            </span>
          </div>


          <h2 className="post-card-title">{post.title}</h2>
          
          <p className="post-card-excerpt">
            {post.excerpt || stripHtml(post.content).substring(0, 150) + '...'}
          </p>


          {post.tags && post.tags.length > 0 && (
            <div className="post-card-tags">
              {post.tags.slice(0, 3).map((tag, index) => (
                <span key={index} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          )}


          <div className="post-card-footer">
            <div className="post-stats">
              <span>
                <FaClock /> {post.readingTime ?? 5} min read
              </span>
              <span>
                <FaStar /> {post.totalStars ?? post.stars ?? 0}
              </span>
              <span>
                <FaEye /> {post.views ?? 0}
              </span>
            </div>
            <button 
              className={`bookmark-btn ${isBookmarked ? 'bookmarked' : ''}`}
              onClick={handleBookmarkClick}
              disabled={bookmarking}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark post'}
            >
              <FaBookmark />
            </button>
          </div>
        </div>
      </Link>
    </motion.article>
  );
};


export default PostCard;
