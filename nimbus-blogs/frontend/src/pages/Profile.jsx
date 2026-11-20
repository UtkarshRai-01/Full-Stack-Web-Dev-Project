import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FaEdit, FaSave, FaTimes, FaUser, FaEnvelope, FaCalendar, FaTrash, FaShieldAlt, FaUserFriends } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';
import PostCard from '../components/posts/PostCard';
import './Profile.css';

// Modern gradient default avatar with extended body covering bottom
const DEFAULT_AVATAR_SVG = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Cdefs%3E%3ClinearGradient id='grad' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%235B86E5;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%2336D1DC;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='200' height='200' rx='100' fill='url(%23grad)'/%3E%3Cg fill='%23ffffff' opacity='0.95'%3E%3Ccircle cx='100' cy='75' r='35'/%3E%3Cpath d='M100 120 C65 120 40 135 40 155 L40 200 L160 200 L160 155 C160 135 135 120 100 120 Z'/%3E%3C/g%3E%3C/svg%3E`;

const Profile = () => {
  const { username } = useParams();
  const { user: currentUser, isAuthenticated, updateUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    bio: '',
    avatar: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const isOwnProfile = isAuthenticated && currentUser && profileUser && currentUser.username === profileUser.username;
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    if (authLoading) {
      return;
    }
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    fetchProfileUser();
    // eslint-disable-next-line
  }, [username, isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (profileUser) {
      const displayAvatar = profileUser.avatar && !profileUser.avatar.startsWith('data:image/svg+xml') 
        ? profileUser.avatar 
        : '';
      setFormData({
        username: profileUser.username,
        bio: profileUser.bio || '',
        avatar: displayAvatar
      });
    }
  }, [profileUser]);

  useEffect(() => {
    if (profileUser && currentUser && !isOwnProfile) {
      const following = currentUser.following?.some(
        (followedUserId) => {
          const id = typeof followedUserId === 'string' ? followedUserId : followedUserId._id;
          return id === profileUser._id;
        }
      );
      setIsFollowing(following);
    }
  }, [profileUser, currentUser, isOwnProfile]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const fetchProfileUser = async () => {
    setLoading(true);
    try {
      const { data } = await usersAPI.getUserByUsername(username);
      const profileUserData = data.user || data;
      setProfileUser(profileUserData);

      if (data.posts) {
        const postsWithAuthor = data.posts.map(post => ({
          ...post,
          author: {
            _id: profileUserData._id,
            username: profileUserData.username,
            avatar: profileUserData.avatar || DEFAULT_AVATAR_SVG,
            email: profileUserData.email
          }
        }));
        setPosts(postsWithAuthor);
        setLoading(false);
      } else {
        if (profileUserData.role !== 'admin') {
          fetchUserPosts(profileUserData._id, profileUserData);
        } else {
          setLoading(false);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      if (!authLoading) {
        navigate('/explore');
      }
    }
  };

  const fetchUserPosts = async (userId, profileUserData) => {
    try {
      const { data } = await usersAPI.getUserPosts(userId);
      const postsWithAuthor = (data.posts || []).map(post => ({
        ...post,
        author: {
          _id: profileUserData._id,
          username: profileUserData.username,
          avatar: profileUserData.avatar || DEFAULT_AVATAR_SVG,
          email: profileUserData.email
        }
      }));
      
      setPosts(postsWithAuthor);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    if (e.target.name === 'avatar') {
      setAvatarError('');
    }
  };

  const validateImageUrl = (url) => {
    return new Promise((resolve) => {
      if (!url || url.trim() === '') {
        resolve(true);
        return;
      }

      try {
        new URL(url);
      } catch {
        resolve(false);
        return;
      }

      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
      
      setTimeout(() => resolve(false), 5000);
    });
  };

  const handleDeleteAvatar = () => {
    setFormData({
      ...formData,
      avatar: ''
    });
    setAvatarError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setAvatarError('');
    setSaving(true);

    try {
      if (formData.avatar && formData.avatar.trim() !== '') {
        const isValidImage = await validateImageUrl(formData.avatar);
        
        if (!isValidImage) {
          setAvatarError('Invalid or broken image URL. Please provide a valid image link.');
          setSaving(false);
          return;
        }
      }

      const dataToSubmit = {
        username: formData.username,
        bio: formData.bio,
        avatar: formData.avatar.trim() || ''
      };

      const { data } = await usersAPI.updateProfile(dataToSubmit);
      updateUser(data);
      setProfileUser(data);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    const displayAvatar = profileUser.avatar && !profileUser.avatar.startsWith('data:image/svg+xml') 
      ? profileUser.avatar 
      : '';
    
    setFormData({
      username: profileUser.username,
      bio: profileUser.bio || '',
      avatar: displayAvatar
    });
    setIsEditing(false);
    setError('');
    setAvatarError('');
  };
  
  const handleFollow = async () => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    if (followLoading) return;

    setFollowLoading(true);
    try {
      const { data } = await usersAPI.followUser(profileUser._id);
      setIsFollowing(data.isFollowing);
      
      setProfileUser({
        ...profileUser,
        followers: data.isFollowing 
          ? [...(profileUser.followers || []), currentUser._id]
          : (profileUser.followers || []).filter(id => {
              const followerId = typeof id === 'string' ? id : id._id;
              return followerId !== currentUser._id;
            })
      });

      const updatedCurrentUser = {
        ...currentUser,
        following: data.isFollowing
          ? [...(currentUser.following || []), profileUser._id]
          : (currentUser.following || []).filter(id => {
              const followingId = typeof id === 'string' ? id : id._id;
              return followingId !== profileUser._id;
            })
      };
      updateUser(updatedCurrentUser);
      
    } catch (error) {
      console.error('Error following user:', error);
    } finally {
      setFollowLoading(false);
    }
  };

  const getDisplayAvatar = () => {
    if (formData.avatar && formData.avatar.trim() !== '' && !formData.avatar.startsWith('data:image/svg+xml')) {
      return formData.avatar;
    }
    if (profileUser?.avatar && !profileUser.avatar.startsWith('data:image/svg+xml')) {
      return profileUser.avatar;
    }
    return DEFAULT_AVATAR_SVG;
  };

  if (authLoading || !profileUser) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  const isProfileUserAdmin = profileUser.role === 'admin';

  return (
    <>
      <Helmet>
        <title>{isOwnProfile ? 'My Profile' : `${profileUser.username}'s Profile`} - Nimbus Blogs</title>
      </Helmet>

      <div className="profile-page">
        <div className="container">
          <motion.div
            className="profile-header"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="profile-cover"></div>
            
            <div className="profile-info">
              <img 
                src={getDisplayAvatar()} 
                alt={profileUser.username}
                className="profile-avatar"
                loading="eager"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = DEFAULT_AVATAR_SVG;
                }}
              />
              
              <div className="profile-details">
                {isEditing && isOwnProfile ? (
                  <form onSubmit={handleSubmit} className="profile-edit-form">
                    <div className="form-group">
                      <label htmlFor="username">
                        <FaUser /> Username
                      </label>
                      <input
                        type="text"
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                        minLength={3}
                        maxLength={30}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="bio">Bio</label>
                      <textarea
                        id="bio"
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        placeholder="Write something about yourself..."
                        maxLength={500}
                        rows={4}
                      />
                      <small>{formData.bio.length}/500</small>
                    </div>

                    <div className="form-group">
                      <label htmlFor="avatar">Avatar URL</label>
                      <div className="avatar-input-wrapper">
                        <input
                          type="url"
                          id="avatar"
                          name="avatar"
                          value={formData.avatar}
                          onChange={handleChange}
                          placeholder="https://example.com/your-avatar.jpg"
                        />
                        {formData.avatar && formData.avatar.trim() !== '' && (
                          <button
                            type="button"
                            className="btn-delete-avatar"
                            onClick={handleDeleteAvatar}
                            aria-label="Remove custom avatar"
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                      <small>Leave blank to use default avatar</small>
                      {avatarError && <div className="field-error">{avatarError}</div>}
                    </div>

                    {error && <div className="error-message">{error}</div>}
                    {success && <div className="success-message">{success}</div>}

                    <div className="form-actions">
                      <button type="submit" className="btn btn-primary" disabled={saving}>
                        <FaSave /> {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                      <button type="button" onClick={handleCancel} className="btn btn-ghost">
                        <FaTimes /> Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="profile-header-top">
                      <h1>{profileUser.username}</h1>
                    </div>
                    
                    {!isProfileUserAdmin && (
                      <div className="profile-stats">
                        <div className="stat">
                          <strong>{profileUser.followers?.length || 0}</strong>
                          <span>Followers</span>
                        </div>
                        <div className="stat">
                          <strong>{profileUser.following?.length || 0}</strong>
                          <span>Following</span>
                        </div>
                        <div className="stat">
                          <strong>{posts.length}</strong>
                          <span>Posts</span>
                        </div>
                      </div>
                    )}
                    
                    <p className="profile-bio">
                      {profileUser.bio || (isProfileUserAdmin ? 'System Administrator' : 'No bio yet.')}
                    </p>

                    <div className="profile-meta">
                      <span>
                        <FaEnvelope /> {profileUser.email}
                      </span>
                      <span>
                        <FaCalendar /> Joined {new Date(profileUser.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      </span>
                    </div>

                    {/* ✅ Profile Actions - Edit Profile and Following buttons */}
                    <div className="profile-actions">
                      {isOwnProfile ? (
                        <>
                          {isAdmin ? (
                            <button 
                              onClick={() => navigate('/admin')} 
                              className="btn btn-primary btn-admin-panel"
                            >
                              <FaShieldAlt /> Admin Panel
                            </button>
                          ) : (
                            <>
                              <button onClick={() => setIsEditing(true)} className="btn btn-primary btn-edit-profile">
                                <FaEdit /> Edit Profile
                              </button>
                              
                              <button 
                                onClick={() => navigate('/following')} 
                                className="btn btn-outline btn-following"
                              >
                                <FaUserFriends /> Following
                              </button>
                            </>
                          )}
                        </>
                      ) : (
                        <button 
                          onClick={handleFollow} 
                          className={`btn ${isFollowing ? 'btn-secondary' : 'btn-primary'}`}
                          disabled={followLoading}
                        >
                          {followLoading ? 'Loading...' : isFollowing ? 'Unfollow' : 'Follow'}
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          {!isProfileUserAdmin && (
            <motion.div
              className="profile-content"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h2>{isOwnProfile ? 'My Posts' : `${profileUser.username}'s Posts`}</h2>
              
              {loading ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                  <p>Loading posts...</p>
                </div>
              ) : posts.length > 0 ? (
                <div className="posts-grid">
                  {posts.map(post => (
                    <PostCard key={post._id} post={post} />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>{isOwnProfile ? "You haven't written any posts yet." : `${profileUser.username} hasn't written any posts yet.`}</p>
                  {isOwnProfile && (
                    <button onClick={() => navigate('/create')} className="btn btn-primary">
                      Create Your First Post
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
};

export default Profile;
