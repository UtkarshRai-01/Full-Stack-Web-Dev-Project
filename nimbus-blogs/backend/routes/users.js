import express from 'express';
import User from '../models/User.js';
import Post from '../models/Post.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Default avatar SVG
const DEFAULT_AVATAR = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'%3E%3Ccircle fill='%236366f1' cx='64' cy='64' r='64'/%3E%3Cg fill='%23ffffff'%3E%3Cpath d='M64 14.5c-12.7 0-23 10.3-23 23s10.3 23 23 23 23-10.3 23-23-10.3-23-23-23zm0 38c-8.3 0-15-6.7-15-15s6.7-15 15-15 15 6.7 15 15-6.7 15-15 15z'/%3E%3Cpath d='M91.5 93.5c0-15.2-12.3-27.5-27.5-27.5s-27.5 12.3-27.5 27.5v13.5h55v-13.5z'/%3E%3C/g%3E%3C/svg%3E`;

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
// IMPORTANT: Must be BEFORE /:username route
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { username, bio, avatar } = req.body;

    // Check if username is taken
    if (username && username !== user.username) {
      const usernameExists = await User.findOne({ username });
      if (usernameExists) {
        return res.status(400).json({ message: 'Username already taken' });
      }
      user.username = username;
    }

    // Update bio - allow empty string
    if (bio !== undefined) {
      user.bio = bio;
    }

    // Update avatar - handle empty string by setting to default
    if (avatar !== undefined) {
      if (avatar === '' || avatar === null || avatar.trim() === '') {
        user.avatar = DEFAULT_AVATAR;
      } else {
        user.avatar = avatar;
      }
    }

    const updatedUser = await user.save();
    
    res.json({
      _id: updatedUser._id,
      username: updatedUser.username,
      email: updatedUser.email,
      avatar: updatedUser.avatar,
      bio: updatedUser.bio,
      followers: updatedUser.followers,
      following: updatedUser.following,
      createdAt: updatedUser.createdAt,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/users/:id/follow
// @desc    Follow/unfollow a user
// @access  Private
router.post('/:id/follow', protect, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }

    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!userToFollow) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isFollowing = currentUser.following.includes(req.params.id);

    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(
        (id) => id.toString() !== req.params.id
      );
      userToFollow.followers = userToFollow.followers.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
    } else {
      // Follow
      currentUser.following.push(req.params.id);
      userToFollow.followers.push(req.user._id);
    }

    await currentUser.save();
    await userToFollow.save();

    res.json({
      isFollowing: !isFollowing,
      followersCount: userToFollow.followers.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/:id/following
// @desc    Get list of users that this user is following
// @access  Public
router.get('/:id/following', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('following', 'username avatar bio followers')
      .select('following');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Add posts count for each following user
    const followingWithDetails = await Promise.all(
      user.following.map(async (followedUser) => {
        const postsCount = await Post.countDocuments({
          author: followedUser._id,
          published: true,
        });

        return {
          ...followedUser.toObject(),
          postsCount,
        };
      })
    );

    res.json({ following: followingWithDetails });
  } catch (error) {
    console.error('Error fetching following:', error);
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/:id/posts
// @desc    Get user's posts
// @access  Public
router.get('/:id/posts', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const total = await Post.countDocuments({
      author: req.params.id,
      published: true,
    });

    const posts = await Post.find({ author: req.params.id, published: true })
      .sort('-createdAt')
      .limit(limit)
      .skip((page - 1) * limit)
      .select('-content');

    res.json({
      posts,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/:username
// @desc    Get user profile by username
// @access  Public
// IMPORTANT: Must be AFTER specific routes like /profile
router.get('/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password')
      .populate('followers', 'username avatar')
      .populate('following', 'username avatar');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's posts
    const posts = await Post.find({ author: user._id, published: true })
      .sort('-createdAt')
      .select('-content');

    res.json({ user, posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
