import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FaChartBar, FaUsers, FaFileAlt, FaUser, FaCheck, FaTimes, FaTrash, FaEye, FaStar } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import './AdminDashboard.css';


const AdminDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchData();
    }
  }, [user, activeTab]);


  // Scroll to top whenever activeTab changes
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, [activeTab]);


  const fetchData = async () => {
    try {
      setLoading(true);
      
      if (activeTab === 'overview') {
        const { data } = await adminAPI.getStats();
        setStats(data);
      } else if (activeTab === 'users') {
        const { data } = await adminAPI.getUsers();
        setUsers(data.users);
      } else if (activeTab === 'posts') {
        const { data } = await adminAPI.getPosts();
        setPosts(data.posts);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };


  // Handle tab change with scroll to top
  const handleTabChange = (tab) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    setActiveTab(tab);
  };


  const handleToggleUserActive = async (userId) => {
    try {
      await adminAPI.toggleUserActive(userId);
      fetchData();
    } catch (error) {
      alert('Error toggling user status');
    }
  };


  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user and all their posts?')) {
      try {
        await adminAPI.deleteUser(userId);
        fetchData();
      } catch (error) {
        alert('Error deleting user');
      }
    }
  };


  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await adminAPI.deletePost(postId);
        fetchData();
      } catch (error) {
        alert('Error deleting post');
      }
    }
  };


  const handleTogglePostPublish = async (postId) => {
    try {
      await adminAPI.togglePostPublish(postId);
      fetchData();
    } catch (error) {
      alert('Error toggling post status');
    }
  };


  if (!isAuthenticated) {
    return <Navigate to="/auth" />;
  }


  if (user && user.role !== 'admin') {
    return <Navigate to="/" />;
  }


  return (
    <>
      <Helmet>
        <title>Admin Dashboard - Nimbus Blogs</title>
      </Helmet>


      <div className="admin-dashboard">
        <div className="admin-sidebar">
          {/* REMOVED DUPLICATE LOGO - Only navbar logo will show */}
          <nav className="admin-nav">
            <button
              className={activeTab === 'overview' ? 'active' : ''}
              onClick={() => handleTabChange('overview')}
            >
              <FaChartBar />
              <span>Overview</span>
            </button>
            <button
              className={activeTab === 'users' ? 'active' : ''}
              onClick={() => handleTabChange('users')}
            >
              <FaUsers />
              <span>Users</span>
            </button>
            <button
              className={activeTab === 'posts' ? 'active' : ''}
              onClick={() => handleTabChange('posts')}
            >
              <FaFileAlt />
              <span>Posts</span>
            </button>
          </nav>
        </div>


        <div className="admin-content">
          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p>Loading...</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && stats && (
                <motion.div
                  className="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <h1>Dashboard Overview</h1>
                  
                  <div className="stats-grid">
                    <div className="stat-card stat-users">
                      <div className="stat-icon">
                        <FaUsers />
                      </div>
                      <div className="stat-info">
                        <h3>TOTAL USERS</h3>
                        <p className="stat-number">{stats.stats.totalUsers}</p>
                      </div>
                    </div>


                    <div className="stat-card stat-active">
                      <div className="stat-icon">
                        <FaUser />
                      </div>
                      <div className="stat-info">
                        <h3>ACTIVE USERS</h3>
                        <p className="stat-number">{stats.stats.activeUsers}</p>
                      </div>
                    </div>


                    <div className="stat-card stat-posts">
                      <div className="stat-icon">
                        <FaFileAlt />
                      </div>
                      <div className="stat-info">
                        <h3>TOTAL POSTS</h3>
                        <p className="stat-number">{stats.stats.totalPosts}</p>
                      </div>
                    </div>


                    <div className="stat-card stat-published">
                      <div className="stat-icon">
                        <FaCheck />
                      </div>
                      <div className="stat-info">
                        <h3>PUBLISHED POSTS</h3>
                        <p className="stat-number">{stats.stats.publishedPosts}</p>
                      </div>
                    </div>
                  </div>


                  <div className="data-section">
                    <div className="section-card">
                      <h2>Recent Users</h2>
                      <div className="table-wrapper">
                        <table>
                          <thead>
                            <tr>
                              <th>USERNAME</th>
                              <th>EMAIL</th>
                              <th>JOINED</th>
                            </tr>
                          </thead>
                          <tbody>
                            {stats.recentUsers.map((user) => (
                              <tr key={user._id}>
                                <td>{user.username}</td>
                                <td>{user.email}</td>
                                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>


                    <div className="section-card">
                      <h2>Top Posts</h2>
                      <div className="table-wrapper">
                        <table>
                          <thead>
                            <tr>
                              <th>TITLE</th>
                              <th>AUTHOR</th>
                              <th>STARS</th>
                              <th>VIEWS</th>
                            </tr>
                          </thead>
                          <tbody>
                            {stats.topPosts.map((post) => (
                              <tr key={post._id}>
                                <td className="post-title">{post.title}</td>
                                <td>{post.author?.username}</td>
                                <td>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <FaStar style={{ color: '#fbbf24', fontSize: '14px' }} />
                                    {post.totalStars || post.totalClaps || 0}
                                  </span>
                                </td>
                                <td>{post.views}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}


              {activeTab === 'users' && (
                <motion.div
                  className="users-management"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <h1>User Management</h1>
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>USERNAME</th>
                          <th>EMAIL</th>
                          <th>ROLE</th>
                          <th>STATUS</th>
                          <th>JOINED</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user) => (
                          <tr key={user._id}>
                            <td>{user.username}</td>
                            <td>{user.email}</td>
                            <td>
                              <span className={`role-badge ${user.role}`}>
                                {user.role}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                                {user.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                            <td className="action-buttons">
                              {user.role !== 'admin' && (
                                <>
                                  <button
                                    className="btn-icon btn-toggle"
                                    onClick={() => handleToggleUserActive(user._id)}
                                    title={user.isActive ? 'Deactivate' : 'Activate'}
                                  >
                                    {user.isActive ? <FaTimes /> : <FaCheck />}
                                  </button>
                                  <button
                                    className="btn-icon btn-danger"
                                    onClick={() => handleDeleteUser(user._id)}
                                    title="Delete User"
                                  >
                                    <FaTrash />
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}


              {activeTab === 'posts' && (
                <motion.div
                  className="posts-management"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <h1>Post Management</h1>
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>TITLE</th>
                          <th>AUTHOR</th>
                          <th>STATUS</th>
                          <th>VIEWS</th>
                          <th>STARS</th>
                          <th>CREATED</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {posts.map((post) => (
                          <tr key={post._id}>
                            <td className="post-title">{post.title}</td>
                            <td>{post.author?.username}</td>
                            <td>
                              <span className={`status-badge ${post.published ? 'published' : 'draft'}`}>
                                {post.published ? 'Published' : 'Draft'}
                              </span>
                            </td>
                            <td>{post.views}</td>
                            <td>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <FaStar style={{ color: '#fbbf24', fontSize: '14px' }} />
                                {post.totalStars || post.totalClaps || 0}
                              </span>
                            </td>
                            <td>{new Date(post.createdAt).toLocaleDateString()}</td>
                            <td className="action-buttons">
                              <button
                                className="btn-icon btn-toggle"
                                onClick={() => handleTogglePostPublish(post._id)}
                                title={post.published ? 'Unpublish' : 'Publish'}
                              >
                                {post.published ? <FaTimes /> : <FaCheck />}
                              </button>
                              <button
                                className="btn-icon btn-danger"
                                onClick={() => handleDeletePost(post._id)}
                                title="Delete Post"
                              >
                                <FaTrash />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};


export default AdminDashboard;
