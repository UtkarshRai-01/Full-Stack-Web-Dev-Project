import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { format } from 'date-fns';
import { FaClock, FaEye, FaStar, FaBookmark, FaEdit, FaTrash } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { bookmarksAPI } from '../services/api';
import ShareButtons from '../components/common/ShareButtons';
import { postsAPI } from '../services/api';
import ProgressBar from '../components/layout/ProgressBar';
import './PostView.css';


const PostView = () => {
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();


  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starring, setStarring] = useState(false);
  const [hasStarred, setHasStarred] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarking, setBookmarking] = useState(false);


  useEffect(() => {
    fetchPost();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // eslint-disable-next-line
  }, [slug]);


  const fetchPost = async () => {
    setLoading(true);
    
    try {
      // Fetch real post from backend
      const { data } = await postsAPI.getPostBySlug(slug);
      
      if (!data) {
        console.log('Post not found');
        navigate('/explore');
        return;
      }


      setPost(data);


      // Check if user has starred this post
      if (isAuthenticated && data.stars) {
        const userHasStarred = data.stars.some((starUserId) => starUserId === user._id);
        setHasStarred(userHasStarred);
      }


      // Check if bookmarked
      if (isAuthenticated) {
        try {
          const { data: bookmarks } = await bookmarksAPI.getBookmarks();
          setIsBookmarked(bookmarks.some((b) => b.post._id === data._id));
        } catch (error) {
          console.log('Error fetching bookmarks');
        }
      }


      // Fetch related posts from the same category
      if (data.categories?.length > 0) {
        try {
          const { data: related } = await postsAPI.getAllPosts({
            category: data.categories[0],
            limit: 3,
          });
          setRelatedPosts(related.posts.filter((p) => p._id !== data._id));
        } catch (error) {
          console.log('Error fetching related posts');
          setRelatedPosts([]);
        }
      }
    } catch (error) {
      console.error('Error fetching post:', error);
      navigate('/explore');
    } finally {
      setLoading(false);
    }
  };


  const handleStar = async () => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }


    if (starring) return;


    setStarring(true);
    try {
      const { data } = await postsAPI.starPost(post._id);
      setPost({ ...post, totalStars: data.totalStars });
      setHasStarred(data.hasStarred);
    } catch (error) {
      console.error('Error starring:', error);
    } finally {
      setStarring(false);
    }
  };


  const handleBookmark = async () => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }


    if (bookmarking) return;


    setBookmarking(true);
    try {
      await bookmarksAPI.toggleBookmark(post._id);
      setIsBookmarked(!isBookmarked);
    } catch (error) {
      console.error('Error bookmarking:', error);
    } finally {
      setBookmarking(false);
    }
  };


  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await postsAPI.deletePost(post._id);
        navigate('/posts');
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };


  // Handle profile click - redirect to auth if not logged in
  const handleProfileClick = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      navigate('/auth');
    }
  };


  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
      </div>
    );
  }


  if (!post) return null;


  const isAuthor = isAuthenticated && user && post.author._id === user._id;


  // Determine profile URL - ALWAYS use /profile/:username (even for your own profile)
  const getProfileUrl = () => {
    if (!isAuthenticated) {
      return '/auth'; // Will redirect to auth page
    }
    // Always go to /profile/:username - even for your own profile
    return `/profile/${post.author.username}`;
  };


  const profileUrl = getProfileUrl();


  return (
    <>
      <Helmet>
        <title>{post.title} - Nimbus Blogs</title>
        <meta name="description" content={post.excerpt || post.title} />
      </Helmet>


      <ProgressBar />


      <article className="post-view">
        <div className="container">
          <motion.div
            className="post-view-content"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <header className="post-header">
              <h1 className="post-title">{post.title}</h1>


              <div className="post-meta-info">
                <div className="author-info">
                  <Link 
                    to={profileUrl} 
                    className="author-avatar-link"
                    onClick={handleProfileClick}
                  >
                    <img src={post.author.avatar} alt={post.author.username} />
                  </Link>
                  <div>
                    <Link 
                      to={profileUrl} 
                      className="author-name"
                      onClick={handleProfileClick}
                    >
                      {post.author.username}
                    </Link>
                    <div className="post-stats">
                      <span>
                        <FaClock /> {post.readingTime || 5} min read
                      </span>
                      <span>•</span>
                      <span>{format(new Date(post.createdAt), 'MMM dd, yyyy')}</span>
                      <span>•</span>
                      <span>
                        <FaEye /> {post.views || 0} views
                      </span>
                    </div>
                  </div>
                </div>


                {isAuthor && (
                  <div className="post-actions">
                    <button
                      className="btn btn-secondary"
                      onClick={() => navigate(`/edit/${post._id}`)}
                    >
                      <FaEdit /> Edit
                    </button>
                    <button
                      className="btn btn-danger"
                      onClick={handleDelete}
                    >
                      <FaTrash /> Delete
                    </button>
                  </div>
                )}
              </div>


              {post.categories && post.categories.length > 0 && (
                <div className="post-categories">
                  {post.categories.map((cat, i) => (
                    <span key={i} className="category-badge">{cat}</span>
                  ))}
                </div>
              )}
            </header>


            {post.coverImage && (
              <div className="post-cover-image">
                <img src={post.coverImage} alt={post.title} />
              </div>
            )}


            <div
              className="post-content"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />


            {post.tags && post.tags.length > 0 && (
              <div className="post-tags">
                {post.tags.map((tag, i) => (
                  <span key={i} className="tag">#{tag}</span>
                ))}
              </div>
            )}


            <div className="engagement-section">
              <div className="engagement-actions">
                <button
                  className={`star-button ${hasStarred ? 'starred' : ''} ${starring ? 'starring' : ''}`}
                  onClick={handleStar}
                  disabled={starring}
                  title={hasStarred ? 'Remove star' : 'Give star'}
                >
                  <FaStar />
                  <span>{post.totalStars || 0}</span>
                </button>
                <button
                  className={`bookmark-button ${isBookmarked ? 'bookmarked' : ''}`}
                  onClick={handleBookmark}
                  disabled={bookmarking}
                >
                  <FaBookmark />
                  <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                </button>
              </div>
              <ShareButtons 
                url={window.location.href} 
                title={post.title} 
                description={post.excerpt} 
              />
            </div>


            <div className="author-card">
              <Link 
                to={profileUrl} 
                className="author-avatar-link"
                onClick={handleProfileClick}
              >
                <img
                  src={post.author.avatar}
                  alt={post.author.username}
                  className="author-avatar-large"
                />
              </Link>
              <div className="author-details">
                <Link 
                  to={profileUrl} 
                  className="author-card-name"
                  onClick={handleProfileClick}
                >
                  <h3>{post.author.username}</h3>
                </Link>
                <p>{post.author.bio || 'No bio available'}</p>
                {post.author.followers && (
                  <div className="author-stats">
                    {post.author.followers.length} followers
                  </div>
                )}
              </div>
            </div>


            {relatedPosts.length > 0 && (
              <div className="related-posts">
                <h2>Related Articles</h2>
                <div className="posts-grid">
                  {relatedPosts.map((p) => (
                    <Link 
                      key={p._id} 
                      to={`/post/${p.slug}`} 
                      className="related-post-card"
                    >
                      {p.coverImage && <img src={p.coverImage} alt={p.title} />}
                      <div className="related-post-info">
                        <h3>{p.title}</h3>
                        <p>{p.author.username}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </article>
    </>
  );
};


export default PostView;
