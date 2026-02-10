const express = require('express');
const multer = require('multer');
const Story = require('../models/Story');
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

// Create story
router.post('/', auth, upload.fields([{ name: 'image' }, { name: 'video' }]), async (req, res) => {
  try {
    const { content } = req.body;
    const image = req.files.image ? req.files.image[0].path : '';
    const video = req.files.video ? req.files.video[0].path : '';
    const story = new Story({ user: req.user.id, content, image, video });
    await story.save();
    res.status(201).json(story);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stories from following users
router.get('/', async (req, res) => {
  try {
    const user = await require('../models/User').findById(req.user.id);
    const followingIds = user.following;
    followingIds.push(req.user.id); // include own stories
    const stories = await Story.find({ user: { $in: followingIds }, expiresAt: { $gt: new Date() } }).populate('user', 'username profilePic').sort({ createdAt: -1 });
    res.json(stories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;