import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';
import api from '../services/api.js';
import './Following.css';

const Following = () => {
  const { user, isAuthenticated } = useAuth();

  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);

    if (isAuthenticated && user) {
      fetchFollowing();
    }
  }, [isAuthenticated, user]);

  const fetchFollowing = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(
        `/users/${user.id}/following`,
        {
          validateStatus: (status) =>
            status === 404 || (status >= 200 && status < 300),
        }
      );

      if (response.status === 404 || response.status === 200) {
        const data = response.data;

        setFollowing(data.following || []);
        setError('');
      } else {
        throw new Error('Failed to fetch following list');
      }
    } catch (err) {
      console.error('Error fetching following:', err);

      setError('Failed to load following list. Please try again.');
      setFollowing([]);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <Navigate to="/auth" />;
  }

  return (
    <>
      <Helmet>
        <title>Following - Nimbus Blogs</title>
        <meta
          name="description"
          content="Authors you're following on Nimbus Blogs"
        />
      </Helmet>

      <div className="following-page">
        <div className="container">
          <div className="following-header">
            <h1>Following</h1>

            <p className="subtitle">
              {following.length}{' '}
              {following.length === 1 ? 'Author' : 'Authors'}
            </p>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading authors...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <div className="error-icon">
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="2"
                  />

                  <path
                    d="M12 8v4M12 16h.01"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <p>{error}</p>

              <button
                onClick={fetchFollowing}
                className="btn btn-primary"
              >
                Try Again
              </button>
            </div>
          ) : following.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <circle
                    cx="9"
                    cy="7"
                    r="4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <path
                    d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <h2>No authors yet</h2>

              <p>
                Start following authors to see their content here
              </p>

              <Link to="/explore" className="btn btn-primary">
                Explore Authors
              </Link>
            </div>
          ) : (
            <div className="following-grid">
              {following.map((author) => (
                <Link
                  to={`/profile/${author.username}`}
                  key={author._id}
                  className="author-card"
                >
                  <div className="author-avatar">
                    <img
                      src={
                        author.avatar ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          author.username
                        )}&background=0071e3&color=fff`
                      }
                      alt={author.username}
                      onError={(e) => {
                        e.target.src =
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            author.username
                          )}&background=0071e3&color=fff`;
                      }}
                    />
                  </div>

                  <div className="author-info">
                    <h3 className="author-name">
                      {author.username}
                    </h3>

                    <div className="author-stats">
                      <div className="stat">
                        <strong>
                          {author.followers?.length || 0}
                        </strong>
                        <span>Followers</span>
                      </div>

                      <span className="stat-divider">•</span>

                      <div className="stat">
                        <strong>
                          {author.postsCount || 0}
                        </strong>
                        <span>Posts</span>
                      </div>
                    </div>
                  </div>

                  <div className="view-profile-btn">
                    <span>View Profile</span>

                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <path
                        d="M5 12h14M12 5l7 7-7 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Following;
