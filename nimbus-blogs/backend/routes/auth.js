import express from 'express';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
  console.log('\n=== REGISTER REQUEST ===');
  console.log('Body:', req.body);
  
  try {
    const { username, email, password } = req.body;

    // Validate input
    if (!username || !email || !password) {
      console.log('Validation failed: Missing fields');
      return res.status(400).json({ message: 'Please provide all fields' });
    }

    console.log('Checking if user exists...');
    
    // Check if user exists
    const userExists = await User.findOne({ $or: [{ email }, { username }] });

    if (userExists) {
      console.log('User already exists');
      return res.status(400).json({ message: 'User already exists' });
    }

    console.log('Creating user...');
    
    // Create user
    const user = await User.create({
      username,
      email,
      password,
    });

    console.log('User created successfully:', user._id);

    const token = generateToken(user._id);

    res.status(201).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar || '',
      role: user.role,
      isActive: user.isActive,
      token,
    });

    console.log('✅ Registration successful');
  } catch (error) {
    console.error('❌ Register error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ message: error.message || 'Registration failed' });
  }
});

// @route   POST /api/auth/login
// @desc    Login user with email or username
// @access  Public
router.post('/login', async (req, res) => {
  console.log('\n=== LOGIN REQUEST ===');
  console.log('Body:', req.body);
  
  try {
    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      return res.status(400).json({ message: 'Please provide email/username and password' });
    }

    console.log('Login attempt with:', emailOrUsername);

    // Check if it's an email (contains @) or username
    const isEmail = emailOrUsername.includes('@');
    
    console.log('Detected as:', isEmail ? 'email' : 'username');

    // Find user by email or username
    const user = await User.findOne(
      isEmail 
        ? { email: emailOrUsername }
        : { username: emailOrUsername }
    );

    if (user && (await user.matchPassword(password))) {
      // CHECK IF ACCOUNT IS DEACTIVATED
      if (!user.isActive) {
        console.log('❌ Account deactivated');
        return res.status(403).json({ 
          message: 'Your account has been deactivated for violating our Terms of Service. Please contact support if you believe this is an error.',
          isActive: false
        });
      }

      console.log('✅ Login successful:', user._id);
      
      const token = generateToken(user._id);
      
      res.json({
        _id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar || '',
        role: user.role,
        isActive: user.isActive,
        token,
      });
    } else {
      console.log('❌ Invalid credentials');
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('❌ Login error:', error.message);
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/auth/google
// @desc    Google OAuth login
// @access  Public
router.post('/google', async (req, res) => {
  console.log('\n=== GOOGLE AUTH REQUEST ===');
  
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ message: 'No credential provided' });
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    console.log('Google user:', email);

    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (!user) {
      const username = email.split('@')[0] + Math.floor(Math.random() * 10000);
      
      user = await User.create({
        username,
        email,
        googleId,
        avatar: picture || '',
        password: Math.random().toString(36).substring(2, 15),
      });
    } else {
      // CHECK IF ACCOUNT IS DEACTIVATED
      if (!user.isActive) {
        console.log('❌ Account deactivated');
        return res.status(403).json({ 
          message: 'Your account has been deactivated for violating our Terms of Service. Please contact support if you believe this is an error.',
          isActive: false
        });
      }
      
      if (!user.googleId) {
        user.googleId = googleId;
        user.avatar = picture || user.avatar || '';
        await user.save();
      }
    }

    const token = generateToken(user._id);

    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar || '',
      role: user.role,
      isActive: user.isActive,
      token,
    });

    console.log('✅ Google authentication successful');
  } catch (error) {
    console.error('❌ Google auth error:', error.message);
    res.status(500).json({ message: 'Google authentication failed' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('followers', 'username avatar')
      .populate('following', 'username avatar');
    res.json(user);
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
