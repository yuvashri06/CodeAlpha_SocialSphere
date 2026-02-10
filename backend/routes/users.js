const express = require('express');
const User = require('../models/User');
const Follow = require('../models/Follow');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send friend request / Follow user
router.post('/:id/follow', auth, async (req, res) => {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ error: 'Cannot follow yourself' });
    const existingFollow = await Follow.findOne({ follower: req.user.id, following: req.params.id });
    if (existingFollow) {
      if (existingFollow.status === 'accepted') {
        // Unfollow
        await Follow.findByIdAndDelete(existingFollow._id);
        await User.findByIdAndUpdate(req.user.id, { $pull: { following: req.params.id } });
        await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.user.id } });
        res.json({ message: 'Unfollowed' });
      } else {
        res.status(400).json({ error: 'Request already sent' });
      }
    } else {
      const follow = new Follow({ follower: req.user.id, following: req.params.id });
      await follow.save();
      res.json({ message: 'Friend request sent' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get followers
router.get('/:id/followers', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('followers', 'username profilePic');
    res.json(user.followers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get following
router.get('/:id/following', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('following', 'username profilePic');
    res.json(user.following);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Accept friend request
router.post('/:id/accept', auth, async (req, res) => {
  try {
    const follow = await Follow.findOne({ follower: req.params.id, following: req.user.id, status: 'pending' });
    if (!follow) return res.status(404).json({ error: 'No pending request' });
    follow.status = 'accepted';
    await follow.save();
    await User.findByIdAndUpdate(req.user.id, { $push: { followers: req.params.id } });
    await User.findByIdAndUpdate(req.params.id, { $push: { following: req.user.id } });
    res.json({ message: 'Friend request accepted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reject friend request
router.post('/:id/reject', auth, async (req, res) => {
  try {
    const follow = await Follow.findOneAndDelete({ follower: req.params.id, following: req.user.id, status: 'pending' });
    if (!follow) return res.status(404).json({ error: 'No pending request' });
    res.json({ message: 'Friend request rejected' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get pending friend requests
router.get('/requests/pending', auth, async (req, res) => {
  try {
    const requests = await Follow.find({ following: req.user.id, status: 'pending' }).populate('follower', 'username profilePic');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Suggest friends
router.get('/suggest', async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('following');
    const followingIds = user.following.map(f => f._id);
    followingIds.push(req.user.id);
    const suggestions = await User.find({ _id: { $nin: followingIds } }).select('username profilePic').limit(10);
    res.json(suggestions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
