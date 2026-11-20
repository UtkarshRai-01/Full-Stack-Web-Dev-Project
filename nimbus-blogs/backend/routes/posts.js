import express from 'express';
import Post from '../models/Post.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/posts/trending
// @desc    Get trending posts based on stars
// @access  Public
// IMPORTANT: Must be BEFORE /:slug route
router.get('/trending', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const posts = await Post.find({ published: true })
      .sort('-totalStars -views')
      .limit(limit)
      .populate('author', 'username avatar')
      .select('-content');

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/posts/id/:id
// @desc    Get post by ID (for editing)
// @access  Private
// IMPORTANT: Must be BEFORE /:slug route
router.get('/id/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username avatar bio');
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is the author
    if (post.author._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this post' });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/posts
// @desc    Get all posts with pagination and filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const category = req.query.category || '';
    const tag = req.query.tag || '';
    const sort = req.query.sort || '-createdAt';

    const query = { published: true };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    if (category) {
      query.categories = category;
    }

    if (tag) {
      query.tags = tag;
    }

    const total = await Post.countDocuments(query);
    const posts = await Post.find(query)
      .sort(sort)
      .limit(limit)
      .skip((page - 1) * limit)
      .populate('author', 'username avatar bio')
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

// @route   GET /api/posts/:slug
// @desc    Get single post by slug
// @access  Public
// IMPORTANT: Must be AFTER specific routes like /trending and /id/:id
router.get('/:slug', async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug }).populate(
      'author',
      'username avatar bio followers'
    );

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Increment views
    post.views += 1;
    await post.save();

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/posts
// @desc    Create a new post
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, content, coverImage, excerpt, categories, tags } = req.body;

    const post = await Post.create({
      title,
      content,
      coverImage,
      excerpt,
      categories,
      tags,
      author: req.user._id,
    });

    const populatedPost = await Post.findById(post._id).populate(
      'author',
      'username avatar'
    );

    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/posts/:id
// @desc    Update a post
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    const { title, content, coverImage, excerpt, categories, tags, published } = req.body;

    post.title = title || post.title;
    post.content = content || post.content;
    post.coverImage = coverImage || post.coverImage;
    post.excerpt = excerpt || post.excerpt;
    post.categories = categories || post.categories;
    post.tags = tags || post.tags;
    post.published = published !== undefined ? published : post.published;

    const updatedPost = await post.save();
    const populatedPost = await Post.findById(updatedPost._id).populate(
      'author',
      'username avatar'
    );

    res.json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/posts/:id
// @desc    Delete a post
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is the author or admin
    if (
      post.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await post.deleteOne();
    res.json({ message: 'Post removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/posts/:id/star
// @desc    Toggle star on a post (add or remove)
// @access  Private
router.post('/:id/star', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userIdString = req.user._id.toString();
    const hasStarred = post.stars.some((star) => star.toString() === userIdString);

    if (hasStarred) {
      // Remove star
      post.stars = post.stars.filter((star) => star.toString() !== userIdString);
    } else {
      // Add star
      post.stars.push(req.user._id);
    }

    // Update total stars count
    post.totalStars = post.stars.length;

    await post.save();
    
    res.json({ 
      totalStars: post.totalStars,
      hasStarred: !hasStarred 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
