import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaEnvelope, FaUser, FaCommentDots } from 'react-icons/fa';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [status, setStatus] = useState({
    loading: false,
    success: false,
    error: null,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    if (status.error) {
      setStatus({ loading: false, success: false, error: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.message) {
      setStatus({
        loading: false,
        success: false,
        error: 'Please fill in all fields correctly.',
      });
      return;
    }
    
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

        setFormData({
          name: '',
          email: '',
          message: '',
        });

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

      setTimeout(() => {
        setStatus({ loading: false, success: false, error: null });
      }, 5000);
    }
  };

  // ✅ Inline styles for button
  const buttonStyle = {
    width: '100%',
    padding: '16px',
    fontSize: '16px',
    fontWeight: '600',
    background: 'linear-gradient(135deg, #0071e3 0%, #00a3ff 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: status.loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.3s ease',
    marginTop: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: status.loading ? 0.7 : 1,
  };

  // ✅ Inline styles for spinner
  const spinnerStyle = {
    display: 'inline-block',
    width: '16px',
    height: '16px',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderTopColor: 'white',
    borderRadius: '50%',
    animation: 'spin-animation 0.8s linear infinite',
    marginRight: '8px',
  };

  return (
    <section id="contact" className="contact-section section">
      {/* ✅ keyframes for spinner animation */}
      <style>{`
        @keyframes spin-animation {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
      
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">Get in Touch</h2>
          <p className="section-subtitle">
            Have questions or feedback? We'd love to hear from you!
          </p>

          <div className="contact-content">
            <div className="contact-info">
              <h3>Contact Information</h3>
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
                <p className="form-message success">
                  ✅ Message sent successfully! We'll get back to you soon.
                </p>
              )}
              
              {status.error && (
                <p className="form-message error">
                  ❌ {status.error}
                </p>
              )}

              {/* ✅ Button with inline styles */}
              <button 
                type="submit" 
                style={buttonStyle}
                disabled={status.loading}
                onMouseEnter={(e) => {
                  if (!status.loading) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 113, 227, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {status.loading ? (
                  <>
                    <span style={spinnerStyle}></span>
                    Sending...
                  </>
                ) : (
                  'Send Message'
                )}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
