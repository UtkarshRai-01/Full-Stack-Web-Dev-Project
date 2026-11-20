import React, { useState, useEffect } from 'react';
import { FaEnvelope, FaUser, FaCommentDots } from 'react-icons/fa';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });

  const [status, setStatus] = useState({
    loading: false,
    success: false,
    error: null,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user starts typing
    if (status.error) {
      setStatus({ loading: false, success: false, error: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name || !formData.email || !formData.message) {
      setStatus({
        loading: false,
        success: false,
        error: 'Please fill in all fields correctly.',
      });
      return;
    }
    
    // Email validation
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(formData.email)) {
      setStatus({
        loading: false,
        success: false,
        error: 'Please provide a valid email address.',
      });
      return;
    }

    setStatus({ loading: true, success: false, error: null });

    try {
      const response = await fetch('http://localhost:5000/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(localStorage.getItem('token') && {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          }),
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatus({
          loading: false,
          success: true,
          error: null,
        });

        // Reset form
        setFormData({
          name: '',
          email: '',
          message: '',
        });

        // Clear success message after 5 seconds
        setTimeout(() => {
          setStatus({ loading: false, success: false, error: null });
        }, 5000);
      } else {
        throw new Error(data.message || 'Failed to send message');
      }
    } catch (error) {
      console.error('Contact form error:', error);
      setStatus({
        loading: false,
        success: false,
        error: error.message || 'Failed to send message. Please try again.',
      });

      // Clear error message after 5 seconds
      setTimeout(() => {
        setStatus({ loading: false, success: false, error: null });
      }, 5000);
    }
  };

  return (
    <div className="contact-page">
      <div className="container">
        <h1 className="page-title">Contact Support</h1>
        
        <div className="contact-content">
          <div className="contact-info">
            <h3>Get In Touch</h3>
            
            <div className="contact-item">
              <FaEnvelope />
              <div>
                <h4>Email</h4>
                <p>contact@nimbusblogs.com</p>
              </div>
            </div>

            <div className="contact-item">
              <FaUser />
              <div>
                <h4>Support</h4>
                <p>Available Monday - Friday, 9AM - 6PM IST</p>
              </div>
            </div>

            <div className="contact-item">
              <FaCommentDots />
              <div>
                <h4>Community</h4>
                <p>Join our Discord community for instant help</p>
              </div>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your name"
                required
                disabled={status.loading}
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
                disabled={status.loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell us what's on your mind..."
                rows="5"
                required
                disabled={status.loading}
              />
            </div>

            {status.success && (
              <p className="form-message-page success">
                ✅ Message sent successfully! We'll get back to you soon.
              </p>
            )}
            
            {status.error && (
              <p className="form-message-page error">
                ❌ {status.error}
              </p>
            )}

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={status.loading}
            >
              {status.loading ? (
                <>
                  <span className="spinner-page"></span>
                  Sending...
                </>
              ) : (
                'Send Message'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
