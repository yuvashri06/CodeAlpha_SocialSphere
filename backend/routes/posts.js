const express = require('express');
const multer = require('multer');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Create post
router.post('/', auth, upload.fields([{ name: 'image' }, { name: 'video' }]), async (req, res) => {
  try {
    const { content, type } = req.body;
    const image = req.files.image ? req.files.image[0].path : '';
    const video = req.files.video ? req.files.video[0].path : '';
    const post = new Post({ user: req.user.id, content, image, video, type });
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all posts (feed)
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().populate('user', 'username profilePic').populate({
      path: 'comments',
      populate: { path: 'user', select: 'username profilePic' }
    }).sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get posts by user
router.get('/user/:id', auth, async (req, res) => {
  try {
    const posts = await Post.find({ user: req.params.id }).populate('user', 'username profilePic').populate({
      path: 'comments',
      populate: { path: 'user', select: 'username profilePic' }
    }).sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Like/Unlike post
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const userId = req.user.id;
    const isLiked = post.likes.includes(userId);
    if (isLiked) {
      post.likes.pull(userId);
      await post.save();
      res.json({ message: 'Unliked' });
    } else {
      post.likes.push(userId);
      await post.save();
      res.json({ message: 'Liked' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add comment
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { content } = req.body;
    const comment = new Comment({ user: req.user.id, post: req.params.id, content });
    await comment.save();
    await Post.findByIdAndUpdate(req.params.id, { $push: { comments: comment._id } });
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get comments for post
router.get('/:id/comments', auth, async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.id }).populate('user', 'username profilePic');
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get reels
router.get('/reels/all', async (req, res) => {
  try {
    const reels = await Post.find({ type: 'reel' }).populate('user', 'username profilePic').populate({
      path: 'comments',
      populate: { path: 'user', select: 'username profilePic' }
    }).sort({ createdAt: -1 });
    res.json(reels);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
