import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Hero from '../components/home/Hero';
import About from '../components/home/About';
import Features from '../components/home/Features';
import Contact from '../components/home/Contact';
import BlogCard from '../components/explore/BlogCard';
import { postsAPI } from '../services/api';
import './Home.css';

const Home = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!location.state?.scrollTo) {
      window.scrollTo(0, 0);
    }
  }, []);

  useEffect(() => {
    if (location.state?.scrollTo) {
      setTimeout(() => {
        const element = document.getElementById(location.state.scrollTo);
        if (element) {
          const offset = 100;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - offset;
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
        navigate(location.pathname, { replace: true, state: {} });
      }, 100);
    }
  }, [location.state?.scrollTo]);

  // Fetch real trending posts from backend
  useEffect(() => {
    const fetchTrendingPosts = async () => {
      try {
        setLoading(true);
        const response = await postsAPI.getTrendingPosts(3);
        const posts = response.data || response || [];
        setTrendingPosts(posts);
      } catch (error) {
        console.error('Error fetching trending posts:', error);
        setTrendingPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingPosts();
  }, []);

  return (
    <>
      <Helmet>
        <title>Nimbus Blogs - Where Stories Take Flight</title>
        <meta name="description" content="Share your thoughts, discover inspiring stories, and connect with a community of passionate writers on Nimbus Blogs." />
      </Helmet>

      <Hero />

      <section className="trending-section">
        <div className="container">
          <h2 className="section-title">Trending Posts</h2>
          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
            </div>
          ) : trendingPosts.length > 0 ? (
            <div className="posts-grid">
              {trendingPosts.map((post) => (
                <BlogCard key={post._id || post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No trending posts yet. Be the first to create one!</p>
            </div>
          )}
        </div>
      </section>

      <About />
      <Features />
      <Contact />
    </>
  );
};

export default Home;
