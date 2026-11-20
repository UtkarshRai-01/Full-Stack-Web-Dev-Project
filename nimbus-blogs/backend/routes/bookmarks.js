import express from 'express';
import Bookmark from '../models/Bookmark.js';
import Post from '../models/Post.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/bookmarks
// @desc    Get user's bookmarks
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({
        path: 'post',
        populate: { path: 'author', select: 'username avatar' },
      })
      .sort('-createdAt');

    res.json(bookmarks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/bookmarks/:postId
// @desc    Add/remove bookmark
// @access  Private
router.post('/:postId', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const existingBookmark = await Bookmark.findOne({
      user: req.user._id,
      post: req.params.postId,
    });

    if (existingBookmark) {
      // Remove bookmark
      await existingBookmark.deleteOne();
      res.json({ bookmarked: false, message: 'Bookmark removed' });
    } else {
      // Add bookmark
      await Bookmark.create({
        user: req.user._id,
        post: req.params.postId,
      });
      res.json({ bookmarked: true, message: 'Bookmark added' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/bookmarks/:id
// @desc    Delete a bookmark
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const bookmark = await Bookmark.findById(req.params.id);

    if (!bookmark) {
      return res.status(404).json({ message: 'Bookmark not found' });
    }

    if (bookmark.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await bookmark.deleteOne();
    res.json({ message: 'Bookmark removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
