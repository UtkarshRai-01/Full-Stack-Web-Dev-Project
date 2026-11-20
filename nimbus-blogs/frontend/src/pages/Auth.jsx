import React, {
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
  useCallback,
  memo,
} from 'react';
import { useNavigate, Navigate, useLocation, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import './Auth.css';

const GOOGLE_BTN_MAX_WIDTH = 360;

/**
 * Google button in its own memoized component so it is NOT affected by
 * form typing or the Sign In / Sign Up toggle. It measures its slot once
 * and passes a fixed pixel width to Google, so the iframe never resizes.
 */
const GoogleButton = memo(function GoogleButton({ onSuccess, onError }) {
  const slotRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [ready, setReady] = useState(false);

  // Always call the latest handlers without changing the props GoogleLogin sees
  const handlers = useRef({ onSuccess, onError });
  handlers.current = { onSuccess, onError };
  const stableSuccess = useCallback((r) => handlers.current.onSuccess(r), []);
  const stableError = useCallback(() => handlers.current.onError(), []);

  // Measure once, before paint, so the iframe renders at its final width
  useLayoutEffect(() => {
    if (slotRef.current) {
      setWidth(
        Math.min(GOOGLE_BTN_MAX_WIDTH, Math.floor(slotRef.current.clientWidth))
      );
    }
  }, []);

  // Reveal the button once Google's iframe has actually been inserted
  useEffect(() => {
    if (!width || !slotRef.current) return;
    const el = slotRef.current;
    let revealTimer;

    const observer = new MutationObserver(() => reveal());

    function reveal() {
      if (el.querySelector('iframe, div[role="button"]')) {
        observer.disconnect();
        revealTimer = setTimeout(() => setReady(true), 150);
      }
    }

    observer.observe(el, { childList: true, subtree: true });
    reveal();

    // Never stay hidden if something goes wrong
    const fallback = setTimeout(() => setReady(true), 3000);

    return () => {
      observer.disconnect();
      clearTimeout(fallback);
      clearTimeout(revealTimer);
    };
  }, [width]);

  return (
    <div className="google-btn-slot" ref={slotRef}>
      {!ready && <div className="google-btn-skeleton" aria-hidden="true" />}
      <div className={`google-btn-inner ${ready ? 'is-ready' : ''}`}>
        {width > 0 && (
          <GoogleLogin
            onSuccess={stableSuccess}
            onError={stableError}
            useOneTap={false}
            theme="filled_blue"
            size="large"
            text="continue_with" // same label for Sign In and Sign Up
            shape="rectangular"
            width={width} // number in px, never "100%"
          />
        )}
      </div>
    </div>
  );
});

const Auth = () => {
  const [isLogin, setIsLogin] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    emailOrUsername: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  if (isAuthenticated) {
    return <Navigate to="/" />;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Submitting form:', isLogin ? 'Login' : 'Register');

      let response;
      if (isLogin) {
        response = await authAPI.login({
          emailOrUsername: formData.emailOrUsername,
          password: formData.password,
        });
      } else {
        response = await authAPI.register({
          username: formData.username,
          email: formData.email,
          password: formData.password,
        });
      }

      console.log('Auth response:', response.data);

      if (response.data && response.data.token) {
        login(response.data, response.data.token);
        navigate('/');
      } else {
        setError('Authentication failed. Please try again.');
      }
    } catch (err) {
      console.error('Auth error:', err);
      const errorMessage =
        err.response?.data?.message || err.message || 'An error occurred';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      console.log('Google credential received');
      const { data } = await authAPI.googleAuth(credentialResponse.credential);
      console.log('Google auth response:', data);

      if (data && data.token) {
        login(data, data.token);
        navigate('/');
      }
    } catch (err) {
      console.error('Google auth error:', err);
      setError('Google authentication failed. Please try again.');
    }
  };

  const handleToggleForm = () => {
    setIsLogin(!isLogin);
    setError('');
    setFormData({ username: '', emailOrUsername: '', email: '', password: '' });
    setShowPassword(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Helmet>
        <title>{isLogin ? 'Sign In' : 'Sign Up'} - Nimbus Blogs</title>
      </Helmet>

      <div className="auth-page">
        <div className="container">
          <motion.div
            className="auth-container"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="auth-header">
              <h1>{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
              <p>
                {isLogin
                  ? 'Sign in to continue your journey'
                  : 'Join our community of writers and readers'}
              </p>
            </div>

            <div className="auth-google">
              <GoogleButton
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google login failed')}
              />
            </div>

            <div className="divider">
              <span>or</span>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {isLogin ? (
                <div className="form-group">
                  <label htmlFor="emailOrUsername">Email or Username</label>
                  <input
                    type="text"
                    id="emailOrUsername"
                    name="emailOrUsername"
                    value={formData.emailOrUsername}
                    onChange={handleChange}
                    placeholder="Enter your email or username"
                    required
                    autoComplete="username"
                  />
                </div>
              ) : (
                <>
                  <div className="form-group">
                    <label htmlFor="username">Username</label>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Choose a username"
                      required
                      minLength={3}
                      autoComplete="username"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your.email@example.com"
                      required
                      autoComplete="email"
                    />
                  </div>
                </>
              )}

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    minLength={6}
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* Forgot Password Link - Only shows on Sign In page */}
              {isLogin && (
                <div className="forgot-password-wrapper">
                  <Link to="/contact" className="forgot-password-link">
                    Forgot Password?
                  </Link>
                </div>
              )}

              {error && <div className="auth-error">{error}</div>}

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={loading}
              >
                {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
              </button>
            </form>

            <div className="auth-switch">
              <p>
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <button type="button" onClick={handleToggleForm}>
                  {isLogin ? 'Sign Up' : 'Sign In'}
                </button>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Auth;