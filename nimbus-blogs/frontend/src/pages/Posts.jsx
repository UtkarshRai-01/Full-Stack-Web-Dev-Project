import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { postsAPI } from '../services/api';
import { FaClock, FaEye, FaStar, FaFilter } from 'react-icons/fa';
import SearchBar from '../components/common/SearchBar';
import './Posts.css';


const Posts = () => {
  const location = useLocation();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');


  const categories = [
    'All',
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


  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchPosts();
  }, [location.pathname]);


  const fetchPosts = async () => {
    setLoading(true);
    
    try {
      const response = await postsAPI.getAllPosts({ limit: 100 });
      const fetchedPosts = response.data?.posts || response.posts || [];
      setPosts(fetchedPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };


  const handleSearch = (term) => {
    setSearchTerm(term);
  };


  const handleFilterChange = (e) => {
    setFilter(e.target.value);
  };


  const filteredPosts = posts.filter(post => {
    const matchesCategory = filter === 'All' || 
      post.categories?.some(cat => cat === filter);
    
    const matchesSearch = !searchTerm || 
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.author.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.categories?.some(cat => cat.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });


  // Fixed: Remove duplicate usernames from suggestions
  const suggestions = [
    ...posts.map(post => post.title),
    ...Array.from(new Set(posts.map(post => post.author.username)))
  ];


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
        <title>All Posts - Nimbus Blogs</title>
        <meta name="description" content="Browse all blog posts on Nimbus Blogs" />
      </Helmet>


      <div className="posts-page">
        <div className="search-section">
          <div className="container">
            <SearchBar 
              onSearch={handleSearch} 
              placeholder="Search articles, topics, authors..." 
              suggestions={suggestions}
              posts={posts}
            />
          </div>
        </div>


        <div className="container">
          <div className="posts-header-with-filter">
            <div className="posts-header">
              <h1>All Posts</h1>
              <p>
                Discover all the amazing content from our community 
                ({filteredPosts.length} posts)
              </p>
            </div>


            <div className="posts-filter-dropdown">
              <label htmlFor="category-select">
                <FaFilter />
                <span>Filter by Category:</span>
              </label>
              <select 
                id="category-select"
                value={filter} 
                onChange={handleFilterChange}
                className="category-select"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>


          {filteredPosts.length > 0 ? (
            <div className="posts-grid">
              {filteredPosts.map((post, index) => (
                <Link 
                  key={post.slug || post._id || index} 
                  to={`/post/${post.slug || post._id}`}
                  className="post-card"
                >
                  <div className="post-image">
                    <img src={post.coverImage} alt={post.title} />
                    {post.categories?.[0] && (
                      <span className="post-category">{post.categories[0]}</span>
                    )}
                  </div>
                  <div className="post-card-content">
                    <h3>{post.title}</h3>
                    <p>{post.excerpt}</p>
                    <div className="post-card-footer">
                      <div className="post-author">
                        <img src={post.author.avatar} alt={post.author.username} />
                        <span>{post.author.username}</span>
                      </div>
                      <div className="post-meta">
                        <span><FaClock /> {post.readingTime || 5} min</span>
                        <span><FaEye /> {post.views || 0}</span>
                        <span><FaStar /> {post.totalStars || 0}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="no-posts">
              <p>No posts found matching your search.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};


export default Posts;
