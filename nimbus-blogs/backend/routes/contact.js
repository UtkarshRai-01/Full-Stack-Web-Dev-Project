import express from 'express';
import { sendContactEmail, sendConfirmationEmail } from '../services/emailService.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const validateContactForm = (req, res, next) => {
  const { name, email, message } = req.body;

  // Check required fields
  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name, email, and message',
    });
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address',
    });
  }

  // Name validation
  if (name.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Name must be at least 2 characters long',
    });
  }

  // Message validation
  if (message.trim().length < 10) {
    return res.status(400).json({
      success: false,
      message: 'Message must be at least 10 characters long',
    });
  }

  next();
};

// @route   POST /api/contact
// @desc    Send contact form email
// @access  Public
router.post('/', validateContactForm, async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Check if user is authenticated (optional)
    let userId = null;
    const token = req.headers.authorization?.split(' ')[1];
    
    if (token) {
      try {
        const jwt = await import('jsonwebtoken');
        const decoded = jwt.default.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
      } catch (err) {
        // Invalid token, continue as guest
        console.log('Invalid token, continuing as guest');
      }
    }

    // Send email to support team
    await sendContactEmail({
      name,
      email,
      message,
      userId,
    });

    // Send confirmation email to user
    await sendConfirmationEmail({ name, email });

    res.status(200).json({
      success: true,
      message: 'Your message has been sent successfully! We\'ll get back to you soon.',
    });

  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message. Please try again later.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// @route   GET /api/contact/test
// @desc    Test email configuration
// @access  Public (for development only)
router.get('/test', async (req, res) => {
  try {
    await sendContactEmail({
      name: 'Test User',
      email: 'test@example.com',
      message: 'This is a test message from Nimbus Blogs contact form to verify email functionality.',
      userId: 'test-user-id-12345',
    });

    res.status(200).json({
      success: true,
      message: 'Test email sent successfully! Check your inbox at ' + process.env.SUPPORT_EMAIL,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to send test email',
      error: error.message,
    });
  }
});

export default router;
