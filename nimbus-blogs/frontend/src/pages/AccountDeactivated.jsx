import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FaBan, FaTimesCircle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import './AccountDeactivated.css';

const AccountDeactivated = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <>
      <Helmet>
        <title>Account Deactivated - NimbusBlogs</title>
      </Helmet>

      <div className="account-deactivated-page">
        <div className="deactivated-content">
          <div className="deactivated-card">
            <div className="deactivated-icon">
              <FaBan />
            </div>

            <h1 className="deactivated-title">Account Deactivated</h1>
            
            <p className="deactivated-message">
              Your account has been deactivated for not following our Terms of Service.
            </p>

            <div className="deactivated-details">
              <h3>What does this mean?</h3>
              <ul className="restrictions-list">
                <li>
                  <FaTimesCircle className="restriction-icon" />
                  <span>You cannot create, edit, or delete posts</span>
                </li>
                <li>
                  <FaTimesCircle className="restriction-icon" />
                  <span>You cannot comment or interact with content</span>
                </li>
                <li>
                  <FaTimesCircle className="restriction-icon" />
                  <span>Your profile and posts are hidden from other users</span>
                </li>
                <li>
                  <FaTimesCircle className="restriction-icon" />
                  <span>You can only log in and log out</span>
                </li>
              </ul>
            </div>

            <div className="deactivated-actions">
              <button className="btn btn-logout" onClick={handleLogout}>
                Logout
              </button>
              <p className="support-text">
                If you believe this is an error, please contact our support team at{' '}
                <a href="mailto:support@nimbusblogs.com">support@nimbusblogs.com</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AccountDeactivated;
