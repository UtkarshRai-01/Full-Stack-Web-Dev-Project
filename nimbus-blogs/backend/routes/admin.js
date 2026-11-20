import express from 'express';
import User from '../models/User.js';
import Post from '../models/Post.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';

const router = express.Router();

// Apply protect and adminOnly to all routes
router.use(protect);
router.use(adminOnly);

// @route   GET /api/admin/stats
// @desc    Get dashboard statistics
// @access  Private/Admin
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPosts = await Post.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const publishedPosts = await Post.countDocuments({ published: true });
    
    const recentUsers = await User.find()
      .select('-password')
      .sort('-createdAt')
      .limit(5);

    const recentPosts = await Post.find()
      .populate('author', 'username avatar')
      .sort('-createdAt')
      .limit(5);

    const topPosts = await Post.find({ published: true })
      .populate('author', 'username avatar')
      .sort('-totalStars -views')
      .limit(5);

    res.json({
      stats: {
        totalUsers,
        totalPosts,
        activeUsers,
        publishedPosts,
      },
      recentUsers,
      recentPosts,
      topPosts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users with pagination
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';

    const query = search
      ? {
          $or: [
            { username: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort('-createdAt')
      .limit(limit)
      .skip((page - 1) * limit);

    res.json({
      users,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/users/:id/toggle-active
// @desc    Toggle user active status
// @access  Private/Admin
router.put('/users/:id/toggle-active', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deactivating admin accounts
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot deactivate admin accounts' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user account
// @access  Private/Admin
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting admin accounts
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot delete admin accounts' });
    }

    // Delete user's posts
    await Post.deleteMany({ author: req.params.id });

    // Delete user
    await user.deleteOne();

    res.json({ message: 'User and their posts deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/posts
// @desc    Get all posts with filters
// @access  Private/Admin
router.get('/posts', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const status = req.query.status; // 'published', 'draft', or undefined for all

    const query = status ? { published: status === 'published' } : {};

    const total = await Post.countDocuments(query);
    const posts = await Post.find(query)
      .populate('author', 'username avatar email')
      .sort('-createdAt')
      .limit(limit)
      .skip((page - 1) * limit);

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

// @route   DELETE /api/admin/posts/:id
// @desc    Delete any post
// @access  Private/Admin
router.delete('/posts/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    await post.deleteOne();
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/posts/:id/toggle-publish
// @desc    Toggle post published status
// @access  Private/Admin
router.put('/posts/:id/toggle-publish', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.published = !post.published;
    await post.save();

    res.json({ message: `Post ${post.published ? 'published' : 'unpublished'}`, post });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
