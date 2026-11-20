import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaClock, FaStar, FaEye } from 'react-icons/fa';
import { format } from 'date-fns';
import './BlogCard.css';


const BlogCard = ({ post }) => {
  const navigate = useNavigate();


  const handleCardClick = () => {
    navigate(`/post/${post.slug || post._id}`);
  };


  // Handle both sample and real post data structures
  const {
    title,
    excerpt,
    coverImage,
    categories = [],
    category,
    author = {},
    readingTime,
    readTime,
    totalStars,
    stars,
    views,
    createdAt,
    date
  } = post;


  const displayCategory = categories[0] || category || 'Uncategorized';
  const displayReadingTime = readingTime ?? (readTime ? readTime.replace(' min read', '') : 5);
  const displayStars = totalStars ?? stars ?? 0;
  const displayViews = views ?? 0;
  const displayDate = createdAt ? format(new Date(createdAt), 'MMM dd, yyyy') : date || 'Recently';


  return (
    <article className="blog-card" onClick={handleCardClick}>
      <div className="blog-card-image">
        <img 
          src={coverImage || 'https://via.placeholder.com/400x250'} 
          alt={title}
          onError={(e) => { e.target.src = 'https://via.placeholder.com/400x250'; }}
        />
        <span className="blog-category">{displayCategory}</span>
      </div>
      <div className="blog-card-content">
        <div className="blog-meta">
          <img 
            src={author.avatar || 'https://ui-avatars.com/api/?name=User&background=0071e3&color=fff'} 
            alt={author.username || author.name || 'Author'} 
            className="author-avatar" 
          />
          <span className="author-name">{author.username || author.name || 'Anonymous'}</span>
          <span className="blog-date">{displayDate}</span>
        </div>
        <div className="blog-title">
          <h3>{title}</h3>
        </div>
        <p className="blog-excerpt">{excerpt}</p>
        <div className="blog-footer">
          <div className="blog-stats">
            <span><FaClock /> {displayReadingTime} min read</span>
            <span><FaStar /> {displayStars}</span>
            <span><FaEye /> {displayViews}</span>
          </div>
        </div>
      </div>
    </article>
  );
};


export default BlogCard;
